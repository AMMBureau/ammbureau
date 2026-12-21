const WORKERS = new Set(["agent-worker", "system"]);
const APPROVERS = new Set(["agent-approver", "agent-admin"]);
const SYSTEM_ACTORS = new Set(["agent-system"]);
const TERMINAL = new Set(["completed", "failed", "cancelled", "denied", "expired"]);
const RISKS = new Set(["read", "write", "privileged", "destructive", "deployment"]);
const STATUSES = new Set(["awaiting_approval", "queued", "running", "cancel_requested", "recovery_required", ...TERMINAL]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function now(context) { const value = context.now ?? new Date().toISOString(); if (!Number.isFinite(Date.parse(value))) throw new TypeError("INVALID_NOW"); return value; }
function scope(run, actor) { text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id"); if (actor.tenantId !== run.tenantId) throw new Error("TENANT_SCOPE_MISMATCH"); }
function worker(actor) { if (!actor || !WORKERS.has(actor.role)) throw new Error("AGENT_WORKER_REQUIRED"); }
function approver(actor) { if (!actor || !APPROVERS.has(actor.role)) throw new Error("AGENT_APPROVER_REQUIRED"); }

/**
 * Records the agent execution state machine only; it never invokes a tool.
 * The trusted service must verify signatures, reserve budgets atomically,
 * issue/renew leases, enforce kill switches and persist audit/run state
 * transactionally before allowing execution.
 */
export function createAgentRun(request, actor, context = {}) {
  if (!request || typeof request !== "object" || Array.isArray(request)) throw new TypeError("INVALID_AGENT_REQUEST");
  for (const key of ["id", "tenantId", "actorId", "toolName", "risk", "idempotencyKey"]) text(request[key], key);
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id");
  if (actor.id !== request.actorId || actor.tenantId !== request.tenantId) throw new Error("AGENT_REQUEST_SCOPE_MISMATCH");
  if (!RISKS.has(request.risk)) throw new Error("INVALID_AGENT_RISK");
  if (!["allow", "approval_required"].includes(context.policyDecision)) throw new Error("AGENT_POLICY_NOT_APPROVED");
  audit(context);
  const createdAt = now(context);
  return {
    id: request.id, tenantId: request.tenantId, requestedBy: request.actorId,
    toolName: request.toolName, risk: request.risk, idempotencyKey: request.idempotencyKey,
    status: context.policyDecision === "approval_required" ? "awaiting_approval" : "queued",
    approvalRequired: context.policyDecision === "approval_required",
    createdAt, updatedAt: createdAt, lastAuditEventId: context.auditEventId,
  };
}

export function transitionAgentRun(run, command, actor, context = {}) {
  if (!run || typeof run !== "object" || Array.isArray(run)) throw new TypeError("INVALID_AGENT_RUN");
  for (const key of ["id", "tenantId", "requestedBy", "toolName", "risk", "status", "idempotencyKey"]) text(run[key], key);
  if (!RISKS.has(run.risk)) throw new Error("INVALID_AGENT_RISK");
  if (!STATUSES.has(run.status)) throw new Error("INVALID_AGENT_STATUS");
  scope(run, actor); audit(context);
  const timestamp = now(context);
  const next = { ...run, updatedAt: timestamp, lastAuditEventId: context.auditEventId };
  switch (command?.type) {
    case "approve":
      if (run.status !== "awaiting_approval") throw new Error("AGENT_APPROVAL_NOT_PENDING");
      approver(actor);
      if (actor.id === run.requestedBy) throw new Error("INDEPENDENT_APPROVER_REQUIRED");
      text(command.approvalId, "approval_id");
      if (!Number.isFinite(Date.parse(command.expiresAt)) || Date.parse(command.expiresAt) <= Date.parse(timestamp)) throw new Error("INVALID_APPROVAL_EXPIRY");
      next.status = "queued";
      next.approval = { id: command.approvalId, approvedBy: actor.id, risk: run.risk, idempotencyKey: run.idempotencyKey, expiresAt: command.expiresAt };
      break;
    case "deny":
      if (run.status !== "awaiting_approval") throw new Error("AGENT_APPROVAL_NOT_PENDING");
      approver(actor); if (actor.id === run.requestedBy) throw new Error("INDEPENDENT_APPROVER_REQUIRED");
      text(command.reasonCode, "reason_code"); next.status = "denied";
      next.denial = { reasonCode: command.reasonCode, deniedBy: actor.id, at: timestamp }; break;
    case "expire-approval":
      if (run.status !== "queued" || run.approvalRequired !== true || !run.approval) throw new Error("AGENT_APPROVAL_NOT_EXPIRABLE");
      if (!SYSTEM_ACTORS.has(actor.role)) throw new Error("AGENT_SYSTEM_REQUIRED");
      text(run.approval.id, "approval_id");
      text(run.approval.approvedBy, "approval_approved_by");
      if (run.approval.risk !== run.risk) throw new Error("AGENT_APPROVAL_RISK_MISMATCH");
      if (run.approval.idempotencyKey !== run.idempotencyKey) throw new Error("AGENT_APPROVAL_IDEMPOTENCY_MISMATCH");
      if (run.approval.approvedBy === run.requestedBy) throw new Error("AGENT_APPROVAL_NOT_INDEPENDENT");
      if (!Number.isFinite(Date.parse(run.approval.expiresAt)) || Date.parse(run.approval.expiresAt) > Date.parse(timestamp)) throw new Error("AGENT_APPROVAL_NOT_EXPIRED");
      next.status = "expired";
      next.expiredAt = timestamp;
      next.expiredApprovalId = run.approval.id;
      break;
    case "expire-lease":
      if (run.status !== "running" && run.status !== "cancel_requested") throw new Error("AGENT_LEASE_NOT_RECOVERABLE");
      if (!SYSTEM_ACTORS.has(actor.role)) throw new Error("AGENT_SYSTEM_REQUIRED");
      if (!run.lease || !Number.isFinite(Date.parse(run.lease.expiresAt)) || Date.parse(run.lease.expiresAt) > Date.parse(timestamp)) throw new Error("AGENT_LEASE_NOT_EXPIRED");
      // A malformed persisted lease must never create an incomplete recovery fence.
      text(run.lease.id, "lease_id");
      text(run.lease.workerId, "lease_worker_id");
      // Do not assume the process stopped when its lease elapsed. Preserve the
      // lease identity as a fence/evidence and block retries pending reconciliation.
      next.status = "recovery_required";
      next.recoveryRequiredAt = timestamp;
      next.recoveryPreviousStatus = run.status;
      next.recoveryLeaseId = run.lease.id;
      next.recoveryWorkerId = run.lease.workerId;
      break;
    case "reconcile-lease":
      if (run.status !== "recovery_required") throw new Error("AGENT_RUN_NOT_AWAITING_RECOVERY");
      if (!SYSTEM_ACTORS.has(actor.role)) throw new Error("AGENT_SYSTEM_REQUIRED");
      text(command.reconciliationId, "reconciliation_id");
      if (command.workerStopped !== true) throw new Error("AGENT_WORKER_STOP_NOT_CONFIRMED");
      if (run.recoveryPreviousStatus !== "running" && run.recoveryPreviousStatus !== "cancel_requested") throw new Error("AGENT_RECOVERY_STATE_INVALID");
      text(run.recoveryLeaseId, "recovery_lease_id");
      text(run.recoveryWorkerId, "recovery_worker_id");
      if (!run.lease) throw new Error("AGENT_RECOVERY_FENCE_MISMATCH");
      text(run.lease.id, "lease_id");
      text(run.lease.workerId, "lease_worker_id");
      if (run.lease.id !== run.recoveryLeaseId || run.lease.workerId !== run.recoveryWorkerId) throw new Error("AGENT_RECOVERY_FENCE_MISMATCH");
      if (run.recoveryPreviousStatus === "cancel_requested") {
        if (command.outcome !== "cancel") throw new Error("AGENT_RECOVERY_OUTCOME_MISMATCH");
        next.status = "cancelled";
        next.cancelledAt = timestamp;
        next.cancellationReconciliationId = command.reconciliationId;
      } else {
        if (command.outcome !== "fail") throw new Error("AGENT_RECOVERY_OUTCOME_MISMATCH");
        text(command.failureCode, "failure_code");
        next.status = "failed";
        next.failedAt = timestamp;
        next.failureCode = command.failureCode;
        next.reconciliationId = command.reconciliationId;
      }
      next.lease = null;
      next.reconciledAt = timestamp;
      next.reconciledBy = actor.id;
      next.workerStoppedConfirmed = true;
      break;
    case "start":
      if (run.status !== "queued") throw new Error("AGENT_RUN_NOT_QUEUED");
      worker(actor);
      if (context.killSwitchEnabled !== false) throw new Error("AGENT_KILL_SWITCH_ACTIVE");
      if (context.policyDecision !== "allow") throw new Error("AGENT_POLICY_NOT_APPROVED");
      if (context.budgetReserved !== true) throw new Error("AGENT_BUDGET_NOT_RESERVED");
      if (run.approvalRequired) {
        const approval = run.approval;
        if (context.approvalVerified !== true || !approval) throw new Error("AGENT_APPROVAL_NOT_VALID");
        try {
          text(approval.id, "approval_id");
          text(approval.approvedBy, "approval_approved_by");
          if (approval.risk !== run.risk) throw new Error("AGENT_APPROVAL_RISK_MISMATCH");
          if (approval.idempotencyKey !== run.idempotencyKey) throw new Error("AGENT_APPROVAL_IDEMPOTENCY_MISMATCH");
        } catch {
          throw new Error("AGENT_APPROVAL_NOT_VALID");
        }
        if (context.approvalId !== approval.id || approval.approvedBy === run.requestedBy ||
            !Number.isFinite(Date.parse(approval.expiresAt)) ||
            Date.parse(approval.expiresAt) <= Date.parse(timestamp)) throw new Error("AGENT_APPROVAL_NOT_VALID");
      }
      text(command.leaseId, "lease_id");
      if (!Number.isFinite(Date.parse(command.leaseExpiresAt)) || Date.parse(command.leaseExpiresAt) <= Date.parse(timestamp)) throw new Error("INVALID_AGENT_LEASE");
      next.status = "running"; next.lease = { id: command.leaseId, expiresAt: command.leaseExpiresAt, workerId: actor.id }; next.startedAt = timestamp; break;
    case "renew":
      if (run.status !== "running") throw new Error("AGENT_RUN_NOT_RUNNING");
      worker(actor);
      text(run.lease?.id, "lease_id");
      text(context.leaseId, "lease_id");
      if (run.lease.workerId !== actor.id || context.leaseId !== run.lease.id ||
          !Number.isFinite(Date.parse(run.lease.expiresAt)) || Date.parse(run.lease.expiresAt) <= Date.parse(timestamp)) throw new Error("AGENT_LEASE_INVALID");
      if (!Number.isFinite(Date.parse(command.leaseExpiresAt)) ||
          Date.parse(command.leaseExpiresAt) <= Date.parse(run.lease.expiresAt) ||
          Date.parse(command.leaseExpiresAt) <= Date.parse(timestamp)) throw new Error("INVALID_AGENT_LEASE_RENEWAL");
      next.lease = { ...run.lease, expiresAt: command.leaseExpiresAt };
      break;
    case "complete":
      if (run.status !== "running") throw new Error("AGENT_RUN_NOT_RUNNING");
      worker(actor);
      text(run.lease?.id, "lease_id");
      text(context.leaseId, "lease_id");
      if (run.lease.workerId !== actor.id || context.leaseId !== run.lease.id || !Number.isFinite(Date.parse(run.lease.expiresAt)) || Date.parse(run.lease.expiresAt) <= Date.parse(timestamp)) throw new Error("AGENT_LEASE_INVALID");
      text(command.resultRef, "result_ref");
      next.status = "completed"; next.resultRef = command.resultRef; next.completedAt = timestamp; next.lease = null; break;
    case "fail":
      if (run.status !== "running") throw new Error("AGENT_RUN_NOT_RUNNING");
      worker(actor);
      text(run.lease?.id, "lease_id");
      text(context.leaseId, "lease_id");
      if (run.lease.workerId !== actor.id || context.leaseId !== run.lease.id || !Number.isFinite(Date.parse(run.lease.expiresAt)) || Date.parse(run.lease.expiresAt) <= Date.parse(timestamp)) throw new Error("AGENT_LEASE_INVALID");
      text(command.failureCode, "failure_code");
      next.status = "failed"; next.failureCode = command.failureCode; next.failedAt = timestamp; next.lease = null; break;
    case "cancel":
      if (TERMINAL.has(run.status)) throw new Error("AGENT_RUN_TERMINAL");
      if (run.status === "cancel_requested") throw new Error("AGENT_CANCELLATION_ALREADY_REQUESTED");
      if (actor.id !== run.requestedBy && actor.role !== "agent-admin") throw new Error("AGENT_CANCEL_NOT_ALLOWED");
      text(command.reasonCode, "reason_code");
      if (run.status === "running") {
        // Keep the lease until its owner acknowledges cancellation. The worker
        // must stop at a safe checkpoint before the run becomes terminal.
        next.status = "cancel_requested";
        next.cancelRequestedAt = timestamp;
        next.cancelReasonCode = command.reasonCode;
        next.cancelRequestedBy = actor.id;
      } else {
        next.status = "cancelled";
        next.cancelledAt = timestamp;
        next.cancelReasonCode = command.reasonCode;
        next.lease = null;
      }
      break;
    case "acknowledge-cancel":
      if (run.status !== "cancel_requested") throw new Error("AGENT_CANCELLATION_NOT_PENDING");
      worker(actor);
      text(run.lease?.id, "lease_id");
      text(context.leaseId, "lease_id");
      if (run.lease.workerId !== actor.id || context.leaseId !== run.lease.id ||
          !Number.isFinite(Date.parse(run.lease.expiresAt)) ||
          Date.parse(run.lease.expiresAt) <= Date.parse(timestamp)) throw new Error("AGENT_LEASE_INVALID");
      next.status = "cancelled";
      next.cancelledAt = timestamp;
      next.cancellationAcknowledgedBy = actor.id;
      next.lease = null;
      break;
    default: throw new Error("UNKNOWN_AGENT_RUN_COMMAND");
  }
  return next;
}
export function isAgentRunTerminal(status) { return TERMINAL.has(status); }


test("agent run creation rejects inherited participant and context fields", () => {
  const inheritedActor = Object.assign(Object.create({ id: requester.id }), { tenantId: requester.tenantId, role: requester.role });
  const inheritedContext = Object.assign(Object.create({ policyDecision: "allow" }), { ...ctx });
  assert.throws(() => createAgentRun(request(), inheritedActor, { ...ctx, policyDecision: "allow" }), /INVALID_AGENT_ACTOR/);
  assert.throws(() => createAgentRun(request(), requester, inheritedContext), /INVALID_AGENT_CONTEXT/);
});

test("agent lifecycle rejects accessor-backed decision inputs without invoking getters", () => {
  let calls = 0;
  const accessorRequest = { ...request() };
  Object.defineProperty(accessorRequest, "risk", { enumerable: true, get() { calls += 1; return "read"; } });
  const accessorActor = { tenantId: requester.tenantId, role: requester.role };
  Object.defineProperty(accessorActor, "id", { enumerable: true, get() { calls += 1; return requester.id; } });
  const accessorContext = { ...ctx };
  Object.defineProperty(accessorContext, "policyDecision", { enumerable: true, get() { calls += 1; return "allow"; } });
  assert.throws(() => createAgentRun(accessorRequest, requester, { ...ctx, policyDecision: "allow" }), /INVALID_AGENT_REQUEST/);
  assert.throws(() => createAgentRun(request(), accessorActor, { ...ctx, policyDecision: "allow" }), /INVALID_AGENT_ACTOR/);
  assert.throws(() => createAgentRun(request(), requester, accessorContext), /INVALID_AGENT_CONTEXT/);
  assert.equal(calls, 0);
});

test("agent transitions reject inherited command, actor and context authority", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const inheritedCommand = Object.assign(Object.create({ type: "cancel" }), { reasonCode: "STOP" });
  const inheritedActor = Object.assign(Object.create({ role: "agent-worker" }), { id: worker.id, tenantId: worker.tenantId });
  const inheritedContext = Object.assign(Object.create({ killSwitchEnabled: false }), { ...ctx, policyDecision: "allow", budgetReserved: true });
  assert.throws(() => transitionAgentRun(queued, inheritedCommand, requester, ctx), /INVALID_AGENT_COMMAND/);
  assert.throws(() => transitionAgentRun(queued, { type: "start", leaseId: "lease", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, inheritedActor, { ...ctx, killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true }), /INVALID_AGENT_ACTOR/);
  assert.throws(() => transitionAgentRun(queued, { type: "start", leaseId: "lease", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, worker, inheritedContext), /INVALID_AGENT_CONTEXT/);
});

test("persisted agent approval and lease records reject custom prototypes and accessors", () => {
  const pending = createAgentRun({ ...request(), risk: "deployment" }, requester, { ...ctx, policyDecision: "approval_required" });
  const approved = step(pending, "approve", approver, { approvalId: "approval-own-data", expiresAt: "2026-12-20T12:20:00.000Z" });
  const inheritedApproval = { ...approved, approval: Object.assign(Object.create({ approvedBy: approver.id }), {
    id: approved.approval.id, risk: approved.approval.risk,
    idempotencyKey: approved.approval.idempotencyKey, expiresAt: approved.approval.expiresAt,
  }) };
  assert.throws(() => step(inheritedApproval, "start", worker, {
    leaseId: "lease-own-data", leaseExpiresAt: "2026-12-20T12:10:00.000Z",
  }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true, approvalVerified: true, approvalId: approved.approval.id }), /INVALID_AGENT_APPROVAL_RECORD/);

  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-accessor", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  });
  let calls = 0;
  const accessorLease = { workerId: worker.id, expiresAt: running.lease.expiresAt };
  Object.defineProperty(accessorLease, "id", { enumerable: true, get() { calls += 1; return "lease-accessor"; } });
  assert.throws(() => step({ ...running, lease: accessorLease }, "complete", worker, { resultRef: "opaque-result" }, { leaseId: "lease-accessor" }), /INVALID_AGENT_LEASE_RECORD/);
  assert.equal(calls, 0);
});
