import test from "node:test";
import assert from "node:assert/strict";
import { createAgentRun, transitionAgentRun, isAgentRunTerminal } from "./agentExecutionLifecycle.mjs";
import { evaluateAgentAction } from "./agentPolicyContract.mjs";
const ctx = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const requester = { id: "member-1", tenantId: "tenant-1", role: "member" };
const worker = { id: "worker-1", tenantId: "tenant-1", role: "agent-worker" };
const approver = { id: "reviewer-1", tenantId: "tenant-1", role: "agent-approver" };
const request = () => ({ id: "run-1", tenantId: "tenant-1", actorId: "member-1", toolName: "profile.read", risk: "read", idempotencyKey: "idem-1" });
const step = (run, type, actor, fields = {}, extra = {}) => transitionAgentRun(run, { type, ...fields }, actor, { ...ctx, ...extra });
test("read-only agent run queues, starts with reserved budget and completes under a valid lease", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-1", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true });
  const completed = step(running, "complete", worker, { resultRef: "opaque-result-1" }, { leaseId: "lease-1" });
  assert.equal(completed.status, "completed");
  assert.equal(isAgentRunTerminal(completed.status), true);
});
test("high-risk run requires independent approval and verified unexpired approval at start", () => {
  const high = { ...request(), risk: "deployment" };
  const pending = createAgentRun(high, requester, { ...ctx, policyDecision: "approval_required" });
  assert.equal(pending.status, "awaiting_approval");
  assert.throws(() => step(pending, "approve", { ...requester, role: "agent-approver" }, { approvalId: "approval-1", expiresAt: "2026-12-20T12:20:00.000Z" }), /INDEPENDENT_APPROVER_REQUIRED/);
  const approved = step(pending, "approve", approver, { approvalId: "approval-1", expiresAt: "2026-12-20T12:20:00.000Z" });
  assert.throws(() => step(approved, "start", worker, { leaseId: "lease-1", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true, approvalVerified: false, approvalId: "approval-1" }), /AGENT_APPROVAL_NOT_VALID/);
  const running = step(approved, "start", worker, { leaseId: "lease-1", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true, approvalVerified: true, approvalId: "approval-1" });
  assert.equal(running.status, "running");
});
test("agent run fails closed on tenant, kill switch, budget, lease and audit violations", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  assert.throws(() => step(queued, "start", { ...worker, tenantId: "tenant-2" }, { leaseId: "l", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true }), /TENANT_SCOPE_MISMATCH/);
  assert.throws(() => step(queued, "start", worker, { leaseId: "l", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, { killSwitchEnabled: true, policyDecision: "allow", budgetReserved: true }), /KILL_SWITCH_ACTIVE/);
  assert.throws(() => step(queued, "start", worker, { leaseId: "l", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: false }), /BUDGET_NOT_RESERVED/);
  assert.throws(() => transitionAgentRun(queued, { type: "cancel", reasonCode: "STOP" }, requester, { now: ctx.now }), /INVALID_AUDIT_EVENT_ID/);
});
test("agent start fails closed unless the trusted kill switch is explicitly inactive", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const start = { type: "start", leaseId: "lease-kill", leaseExpiresAt: "2026-12-20T12:10:00.000Z" };
  const authorized = { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true };
  assert.equal(step(queued, "start", worker, start, authorized).status, "running");
  assert.throws(() => step(queued, "start", worker, start, { ...authorized, killSwitchEnabled: true }), /AGENT_KILL_SWITCH_ACTIVE/);
  assert.throws(() => step(queued, "start", worker, start, { policyDecision: "allow", budgetReserved: true }), /AGENT_KILL_SWITCH_ACTIVE/);
});

test("malformed persisted approval expiry fails closed at worker start", () => {
  const pending = createAgentRun({ ...request(), risk: "deployment" }, requester, { ...ctx, policyDecision: "approval_required" });
  const approved = step(pending, "approve", approver, { approvalId: "approval-malformed", expiresAt: "2026-12-20T12:20:00.000Z" });
  const corrupted = { ...approved, approval: { ...approved.approval, expiresAt: "not-a-date" } };
  assert.throws(() => step(corrupted, "start", worker, { leaseId: "lease-1", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
    approvalVerified: true, approvalId: "approval-malformed",
  }), /AGENT_APPROVAL_NOT_VALID/);
});

test("requester can cancel a nonterminal run but cannot cancel a completed run", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const canceled = step(queued, "cancel", requester, { reasonCode: "MEMBER_REQUEST" });
  assert.equal(canceled.status, "cancelled");
  assert.throws(() => step(canceled, "cancel", requester, { reasonCode: "AGAIN" }), /AGENT_RUN_TERMINAL/);
});

test("expired worker lease cannot complete or fail an agent run", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-expired", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true });
  const expiredContext = { now: "2026-12-20T12:06:00.000Z", leaseId: "lease-expired" };
  assert.throws(() => transitionAgentRun(running, { type: "complete", resultRef: "result-1" }, worker, { ...ctx, ...expiredContext }), /AGENT_LEASE_INVALID/);
  assert.throws(() => transitionAgentRun(running, { type: "fail", failureCode: "WORKER_ERROR" }, worker, { ...ctx, ...expiredContext }), /AGENT_LEASE_INVALID/);
});

test("malformed worker lease expiry cannot complete or fail an agent run", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-malformed", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true });
  const malformed = { ...running, lease: { ...running.lease, expiresAt: "not-a-valid-date" } };
  const leaseContext = { ...ctx, leaseId: "lease-malformed" };
  assert.throws(() => transitionAgentRun(malformed, { type: "complete", resultRef: "result-1" }, worker, leaseContext), /AGENT_LEASE_INVALID/);
  assert.throws(() => transitionAgentRun(malformed, { type: "fail", failureCode: "WORKER_ERROR" }, worker, leaseContext), /AGENT_LEASE_INVALID/);
});

test("worker can renew only its own live lease to a strictly later expiry", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-renew", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true });
  const renewed = step(running, "renew", worker, { leaseExpiresAt: "2026-12-20T12:20:00.000Z" }, { leaseId: "lease-renew" });
  assert.equal(renewed.lease.id, "lease-renew");
  assert.equal(renewed.lease.workerId, worker.id);
  assert.equal(renewed.lease.expiresAt, "2026-12-20T12:20:00.000Z");
  assert.throws(() => step(running, "renew", { ...worker, id: "worker-2" }, { leaseExpiresAt: "2026-12-20T12:20:00.000Z" }, { leaseId: "lease-renew" }), /AGENT_LEASE_INVALID/);
  assert.throws(() => step(running, "renew", worker, { leaseExpiresAt: "2026-12-20T12:09:00.000Z" }, { leaseId: "lease-renew" }), /INVALID_AGENT_LEASE_RENEWAL/);
  assert.throws(() => step(running, "renew", worker, { leaseExpiresAt: "not-a-date" }, { leaseId: "lease-renew" }), /INVALID_AGENT_LEASE_RENEWAL/);
});
test("worker cannot renew an expired or malformed current lease", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-renew-expired", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true });
  const expired = { ...ctx, now: "2026-12-20T12:06:00.000Z", leaseId: "lease-renew-expired" };
  assert.throws(() => transitionAgentRun(running, { type: "renew", leaseExpiresAt: "2026-12-20T12:30:00.000Z" }, worker, expired), /AGENT_LEASE_INVALID/);
  const malformed = { ...running, lease: { ...running.lease, expiresAt: "not-a-date" } };
  assert.throws(() => transitionAgentRun(malformed, { type: "renew", leaseExpiresAt: "2026-12-20T12:30:00.000Z" }, worker, { ...ctx, leaseId: "lease-renew-expired" }), /AGENT_LEASE_INVALID/);
});

test("cancelling a running agent requests cancellation and requires its live lease owner to acknowledge", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-cancel", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true });
  const requested = step(running, "cancel", requester, { reasonCode: "MEMBER_REQUEST" });
  assert.equal(requested.status, "cancel_requested");
  assert.equal(requested.lease.id, "lease-cancel");
  assert.equal(isAgentRunTerminal(requested.status), false);
  assert.throws(() => step(requested, "complete", worker, { resultRef: "late-result" }, { leaseId: "lease-cancel" }), /AGENT_RUN_NOT_RUNNING/);
  assert.throws(() => step(requested, "acknowledge-cancel", { ...worker, id: "worker-2" }, {}, { leaseId: "lease-cancel" }), /AGENT_LEASE_INVALID/);
  assert.throws(() => step(requested, "cancel", requester, { reasonCode: "AGAIN" }), /AGENT_CANCELLATION_ALREADY_REQUESTED/);
  const acknowledged = step(requested, "acknowledge-cancel", worker, {}, { leaseId: "lease-cancel" });
  assert.equal(acknowledged.status, "cancelled");
  assert.equal(acknowledged.lease, null);
  assert.equal(acknowledged.cancellationAcknowledgedBy, worker.id);
  assert.equal(isAgentRunTerminal(acknowledged.status), true);
});

test("queued agent run can be cancelled immediately without acquiring a worker lease", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const cancelled = step(queued, "cancel", requester, { reasonCode: "MEMBER_REQUEST" });
  assert.equal(cancelled.status, "cancelled");
  assert.equal(cancelled.lease, null);
});

test("system expires an approved queued run after its approval deadline", () => {
  const pending = createAgentRun({ ...request(), risk: "deployment" }, requester, { ...ctx, policyDecision: "approval_required" });
  const approved = step(pending, "approve", approver, { approvalId: "approval-expire", expiresAt: "2026-12-20T12:05:00.000Z" });
  const system = { id: "agent-system-1", tenantId: "tenant-1", role: "agent-system" };
  assert.throws(() => transitionAgentRun(approved, { type: "expire-approval" }, system, { ...ctx, now: "2026-12-20T12:04:59.999Z" }), /AGENT_APPROVAL_NOT_EXPIRED/);
  const expired = transitionAgentRun(approved, { type: "expire-approval" }, system, { ...ctx, now: "2026-12-20T12:05:00.000Z" });
  assert.equal(expired.status, "expired");
  assert.equal(expired.expiredApprovalId, "approval-expire");
  assert.equal(isAgentRunTerminal(expired.status), true);
  assert.throws(() => step(expired, "start", worker, { leaseId: "lease-expired-approval", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, {
    now: "2026-12-20T12:05:01.000Z", killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  }), /AGENT_RUN_NOT_QUEUED/);
});
test("approval expiry fails closed for non-system actors, malformed deadlines and unapproved runs", () => {
  const pending = createAgentRun({ ...request(), risk: "deployment" }, requester, { ...ctx, policyDecision: "approval_required" });
  const approved = step(pending, "approve", approver, { approvalId: "approval-expire-2", expiresAt: "2026-12-20T12:05:00.000Z" });
  const system = { id: "agent-system-1", tenantId: "tenant-1", role: "agent-system" };
  assert.throws(() => transitionAgentRun(approved, { type: "expire-approval" }, approver, { ...ctx, now: "2026-12-20T12:06:00.000Z" }), /AGENT_SYSTEM_REQUIRED/);
  const malformed = { ...approved, approval: { ...approved.approval, expiresAt: "invalid" } };
  assert.throws(() => transitionAgentRun(malformed, { type: "expire-approval" }, system, { ...ctx, now: "2026-12-20T12:06:00.000Z" }), /AGENT_APPROVAL_NOT_EXPIRED/);
  const ordinary = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  assert.throws(() => transitionAgentRun(ordinary, { type: "expire-approval" }, system, { ...ctx, now: "2026-12-20T12:06:00.000Z" }), /AGENT_APPROVAL_NOT_EXPIRABLE/);
});

test("system moves expired running leases to recovery_required without releasing the fence", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-recovery", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  });
  const system = { id: "agent-system-reaper", tenantId: "tenant-1", role: "agent-system" };
  assert.throws(() => transitionAgentRun(running, { type: "expire-lease" }, system, { ...ctx, now: "2026-12-20T12:04:59.999Z" }), /AGENT_LEASE_NOT_EXPIRED/);
  const recovered = transitionAgentRun(running, { type: "expire-lease" }, system, { ...ctx, now: "2026-12-20T12:05:00.000Z" });
  assert.equal(recovered.status, "recovery_required");
  assert.equal(recovered.recoveryLeaseId, "lease-recovery");
  assert.equal(recovered.recoveryWorkerId, worker.id);
  assert.equal(recovered.lease.id, "lease-recovery");
  assert.equal(isAgentRunTerminal(recovered.status), false);
  assert.throws(() => step(recovered, "complete", worker, { resultRef: "stale-result" }, { now: "2026-12-20T12:06:00.000Z", leaseId: "lease-recovery" }), /AGENT_RUN_NOT_RUNNING/);
  assert.throws(() => step(recovered, "start", worker, { leaseId: "lease-new", leaseExpiresAt: "2026-12-20T12:20:00.000Z" }, {
    now: "2026-12-20T12:06:00.000Z", killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  }), /AGENT_RUN_NOT_QUEUED/);
});
test("expired lease recovery is system-only and fails closed for malformed or missing leases", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-recovery-invalid", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  });
  const system = { id: "agent-system-reaper", tenantId: "tenant-1", role: "agent-system" };
  assert.throws(() => transitionAgentRun(running, { type: "expire-lease" }, worker, { ...ctx, now: "2026-12-20T12:06:00.000Z" }), /AGENT_SYSTEM_REQUIRED/);
  const malformed = { ...running, lease: { ...running.lease, expiresAt: "not-a-date" } };
  assert.throws(() => transitionAgentRun(malformed, { type: "expire-lease" }, system, { ...ctx, now: "2026-12-20T12:06:00.000Z" }), /AGENT_LEASE_NOT_EXPIRED/);
  const withoutLease = { ...running, lease: null };
  assert.throws(() => transitionAgentRun(withoutLease, { type: "expire-lease" }, system, { ...ctx, now: "2026-12-20T12:06:00.000Z" }), /AGENT_LEASE_NOT_EXPIRED/);
});
test("an expired lease after a cancellation request requires reconciliation, not assumed cancellation", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-cancel-recovery", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  });
  const requested = step(running, "cancel", requester, { reasonCode: "MEMBER_REQUEST" });
  const system = { id: "agent-system-reaper", tenantId: "tenant-1", role: "agent-system" };
  const recovered = transitionAgentRun(requested, { type: "expire-lease" }, system, { ...ctx, now: "2026-12-20T12:06:00.000Z" });
  assert.equal(recovered.status, "recovery_required");
  assert.equal(recovered.recoveryPreviousStatus, "cancel_requested");
  assert.equal(recovered.lease.id, "lease-cancel-recovery");
  assert.equal(isAgentRunTerminal(recovered.status), false);
});

test("system can reconcile an expired running lease only after confirming the old worker stopped", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-reconcile", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  });
  const system = { id: "agent-system-reconcile", tenantId: "tenant-1", role: "agent-system" };
  const recovery = transitionAgentRun(running, { type: "expire-lease" }, system, { ...ctx, now: "2026-12-20T12:06:00.000Z" });
  assert.throws(() => transitionAgentRun(recovery, { type: "reconcile-lease", reconciliationId: "rec-1", workerStopped: false, outcome: "fail", failureCode: "LEASE_EXPIRED" }, system, { ...ctx, now: "2026-12-20T12:07:00.000Z" }), /AGENT_WORKER_STOP_NOT_CONFIRMED/);
  assert.throws(() => transitionAgentRun(recovery, { type: "reconcile-lease", reconciliationId: "rec-1", workerStopped: true, outcome: "cancel" }, system, { ...ctx, now: "2026-12-20T12:07:00.000Z" }), /AGENT_RECOVERY_OUTCOME_MISMATCH/);
  const failed = transitionAgentRun(recovery, { type: "reconcile-lease", reconciliationId: "rec-1", workerStopped: true, outcome: "fail", failureCode: "LEASE_EXPIRED" }, system, { ...ctx, now: "2026-12-20T12:07:00.000Z" });
  assert.equal(failed.status, "failed");
  assert.equal(failed.lease, null);
  assert.equal(failed.reconciliationId, "rec-1");
  assert.equal(isAgentRunTerminal(failed.status), true);
});
test("cancellation-request recovery can only reconcile to cancelled after old worker stop is confirmed", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-reconcile-cancel", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  });
  const requested = step(running, "cancel", requester, { reasonCode: "MEMBER_REQUEST" });
  const system = { id: "agent-system-reconcile", tenantId: "tenant-1", role: "agent-system" };
  const recovery = transitionAgentRun(requested, { type: "expire-lease" }, system, { ...ctx, now: "2026-12-20T12:06:00.000Z" });
  assert.throws(() => transitionAgentRun(recovery, { type: "reconcile-lease", reconciliationId: "rec-2", workerStopped: true, outcome: "fail", failureCode: "STOPPED" }, system, { ...ctx, now: "2026-12-20T12:07:00.000Z" }), /AGENT_RECOVERY_OUTCOME_MISMATCH/);
  const cancelled = transitionAgentRun(recovery, { type: "reconcile-lease", reconciliationId: "rec-2", workerStopped: true, outcome: "cancel" }, system, { ...ctx, now: "2026-12-20T12:07:00.000Z" });
  assert.equal(cancelled.status, "cancelled");
  assert.equal(cancelled.lease, null);
  assert.equal(cancelled.cancellationReconciliationId, "rec-2");
  assert.equal(isAgentRunTerminal(cancelled.status), true);
});
test("lease reconciliation fails closed for non-system actors and changed fence identity", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-reconcile-fence", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  });
  const system = { id: "agent-system-reconcile", tenantId: "tenant-1", role: "agent-system" };
  const recovery = transitionAgentRun(running, { type: "expire-lease" }, system, { ...ctx, now: "2026-12-20T12:06:00.000Z" });
  assert.throws(() => transitionAgentRun(recovery, { type: "reconcile-lease", reconciliationId: "rec-3", workerStopped: true, outcome: "fail", failureCode: "STOPPED" }, worker, { ...ctx, now: "2026-12-20T12:07:00.000Z" }), /AGENT_SYSTEM_REQUIRED/);
  const corrupted = { ...recovery, lease: { ...recovery.lease, id: "different-lease" } };
  assert.throws(() => transitionAgentRun(corrupted, { type: "reconcile-lease", reconciliationId: "rec-3", workerStopped: true, outcome: "fail", failureCode: "STOPPED" }, system, { ...ctx, now: "2026-12-20T12:07:00.000Z" }), /AGENT_RECOVERY_FENCE_MISMATCH/);
});


test("expired lease recovery rejects persisted leases without complete worker fence identity", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-missing-fence", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  });
  const system = { id: "agent-system-reaper", tenantId: "tenant-1", role: "agent-system" };
  const missingLeaseId = { ...running, lease: { ...running.lease, id: "" } };
  const missingWorkerId = { ...running, lease: { ...running.lease, workerId: "" } };
  const expiredContext = { ...ctx, now: "2026-12-20T12:06:00.000Z" };
  assert.throws(() => transitionAgentRun(missingLeaseId, { type: "expire-lease" }, system, expiredContext), /INVALID_LEASE_ID/);
  assert.throws(() => transitionAgentRun(missingWorkerId, { type: "expire-lease" }, system, expiredContext), /INVALID_LEASE_WORKER_ID/);
});

test("lease reconciliation rejects malformed persisted recovery state before releasing its fence", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, { leaseId: "lease-corrupt-recovery", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  });
  const system = { id: "agent-system-reconcile", tenantId: "tenant-1", role: "agent-system" };
  const recovery = transitionAgentRun(running, { type: "expire-lease" }, system, { ...ctx, now: "2026-12-20T12:06:00.000Z" });
  const malformedPreviousStatus = { ...recovery, recoveryPreviousStatus: "completed" };
  const missingRecoveryLease = { ...recovery, recoveryLeaseId: "" };
  const missingRecoveryWorker = { ...recovery, recoveryWorkerId: "" };
  const command = { type: "reconcile-lease", reconciliationId: "rec-corrupt", workerStopped: true, outcome: "fail", failureCode: "LEASE_EXPIRED" };
  const reconcileContext = { ...ctx, now: "2026-12-20T12:07:00.000Z" };
  assert.throws(() => transitionAgentRun(malformedPreviousStatus, command, system, reconcileContext), /AGENT_RECOVERY_STATE_INVALID/);
  assert.throws(() => transitionAgentRun(missingRecoveryLease, command, system, reconcileContext), /INVALID_RECOVERY_LEASE_ID/);
  assert.throws(() => transitionAgentRun(missingRecoveryWorker, command, system, reconcileContext), /INVALID_RECOVERY_WORKER_ID/);
});


test("worker start rejects persisted approvals without identity or an independent approver", () => {
  const pending = createAgentRun({ ...request(), risk: "deployment" }, requester, { ...ctx, policyDecision: "approval_required" });
  const approved = step(pending, "approve", approver, { approvalId: "approval-integrity", expiresAt: "2026-12-20T12:20:00.000Z" });
  const missingId = { ...approved, approval: { ...approved.approval, id: "" } };
  const missingApprover = { ...approved, approval: { ...approved.approval, approvedBy: "" } };
  const selfApproved = { ...approved, approval: { ...approved.approval, approvedBy: requester.id } };
  const mismatchedRisk = { ...approved, approval: { ...approved.approval, risk: "read" } };
  const mismatchedIdempotencyKey = { ...approved, approval: { ...approved.approval, idempotencyKey: "replayed-operation" } };
  const start = { leaseId: "lease-approval-integrity", leaseExpiresAt: "2026-12-20T12:10:00.000Z" };
  const authorization = { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true, approvalVerified: true, approvalId: "approval-integrity" };
  for (const corrupted of [missingId, missingApprover, selfApproved, mismatchedRisk, mismatchedIdempotencyKey]) {
    assert.throws(() => step(corrupted, "start", worker, start, authorization), /AGENT_APPROVAL_NOT_VALID/);
  }
});

test("approval expiry rejects malformed persisted approval identity", () => {
  const pending = createAgentRun({ ...request(), risk: "deployment" }, requester, { ...ctx, policyDecision: "approval_required" });
  const approved = step(pending, "approve", approver, { approvalId: "approval-expiry-integrity", expiresAt: "2026-12-20T12:20:00.000Z" });
  const system = { id: "agent-system-expiry", tenantId: "tenant-1", role: "agent-system" };
  const expiredContext = { ...ctx, now: "2026-12-20T12:21:00.000Z" };
  const command = { type: "expire-approval" };
  assert.throws(() => transitionAgentRun({ ...approved, approval: { ...approved.approval, id: "" } }, command, system, expiredContext), /INVALID_APPROVAL_ID/);
  assert.throws(() => transitionAgentRun({ ...approved, approval: { ...approved.approval, approvedBy: "" } }, command, system, expiredContext), /INVALID_APPROVAL_APPROVED_BY/);
  assert.throws(() => transitionAgentRun({ ...approved, approval: { ...approved.approval, approvedBy: requester.id } }, command, system, expiredContext), /AGENT_APPROVAL_NOT_INDEPENDENT/);
  assert.throws(() => transitionAgentRun({ ...approved, approval: { ...approved.approval, risk: "read" } }, command, system, expiredContext), /AGENT_APPROVAL_RISK_MISMATCH/);
  assert.throws(() => transitionAgentRun({ ...approved, approval: { ...approved.approval, idempotencyKey: "replayed-operation" } }, command, system, expiredContext), /AGENT_APPROVAL_IDEMPOTENCY_MISMATCH/);
});

test("agent policy and execution lifecycle enforce the same fail-closed kill-switch contract", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const action = {
    tenantId: "tenant-1", actorId: "member-1", toolName: "profile.read",
    requestId: "run-1", risk: "read", estimatedCost: 1,
  };
  const policy = {
    allowedTools: ["profile.read"], maxRisk: "read",
    maxCostPerAction: 2,
  };
  for (const killSwitchEnabled of [true, undefined]) {
    const evaluated = evaluateAgentAction(action, { ...policy, killSwitchEnabled }, {
      auditEventId: "audit-1", remainingBudget: 5, now: ctx.now,
    });
    assert.equal(evaluated.decision, "deny");
    assert.equal(evaluated.reason, "AGENT_KILL_SWITCH_ACTIVE");
    assert.throws(() => step(queued, "start", worker, {
      leaseId: "lease-cross-layer",
      leaseExpiresAt: "2026-12-20T12:10:00.000Z",
    }, {
      killSwitchEnabled, policyDecision: "allow", budgetReserved: true,
    }), /AGENT_KILL_SWITCH_ACTIVE/);
  }
  const enabled = evaluateAgentAction(action, { ...policy, killSwitchEnabled: false }, {
    auditEventId: "audit-1", remainingBudget: 5, now: ctx.now,
  });
  assert.equal(enabled.decision, "allow");
  assert.equal(step(queued, "start", worker, {
    leaseId: "lease-cross-layer-safe",
    leaseExpiresAt: "2026-12-20T12:10:00.000Z",
  }, {
    killSwitchEnabled: false, policyDecision: enabled.decision, budgetReserved: true,
  }).status, "running");
});

test("persisted agent runs fail closed when idempotency, risk or status integrity is missing", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const commands = [
    { type: "cancel", reasonCode: "MEMBER_REQUEST" },
    { type: "start", leaseId: "lease-integrity", leaseExpiresAt: "2026-12-20T12:10:00.000Z" },
  ];
  for (const command of commands) {
    const malformedKey = { ...queued };
    delete malformedKey.idempotencyKey;
    assert.throws(() => transitionAgentRun(malformedKey, command, requester, {
      ...ctx, killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
    }), /INVALID_IDEMPOTENCYKEY/);
  }
  assert.throws(() => transitionAgentRun({ ...queued, idempotencyKey: "  " },
    { type: "cancel", reasonCode: "MEMBER_REQUEST" }, requester, ctx), /INVALID_IDEMPOTENCYKEY/);
  assert.throws(() => transitionAgentRun({ ...queued, risk: "unknown" },
    { type: "cancel", reasonCode: "MEMBER_REQUEST" }, requester, ctx), /INVALID_AGENT_RISK/);
  assert.throws(() => transitionAgentRun({ ...queued, status: "running-unverified" },
    { type: "cancel", reasonCode: "MEMBER_REQUEST" }, requester, ctx), /INVALID_AGENT_STATUS/);
});

test("worker lease operations reject missing persisted and supplied lease identifiers", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const running = step(queued, "start", worker, {
    leaseId: "lease-identifier-required",
    leaseExpiresAt: "2026-12-20T12:10:00.000Z",
  }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true });
  const malformedRunning = { ...running, lease: { ...running.lease } };
  delete malformedRunning.lease.id;
  const malformedCancelRequested = step(running, "cancel", requester, { reasonCode: "MEMBER_REQUEST" });
  delete malformedCancelRequested.lease.id;

  assert.throws(() => step(malformedRunning, "renew", worker, {
    leaseExpiresAt: "2026-12-20T12:20:00.000Z",
  }), /INVALID_LEASE_ID/);
  assert.throws(() => step(malformedRunning, "complete", worker, {
    resultRef: "result-without-lease-id",
  }), /INVALID_LEASE_ID/);
  assert.throws(() => step(malformedRunning, "fail", worker, {
    failureCode: "FAIL_WITHOUT_LEASE_ID",
  }), /INVALID_LEASE_ID/);
  assert.throws(() => step(malformedCancelRequested, "acknowledge-cancel", worker), /INVALID_LEASE_ID/);

  assert.throws(() => step(running, "renew", worker, {
    leaseExpiresAt: "2026-12-20T12:20:00.000Z",
  }, { leaseId: " " }), /INVALID_LEASE_ID/);
});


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


test("agent lifecycle rejects coercible object timestamps without invoking toString getters", () => {
  let getterCalls = 0;
  const hostileTimestamp = {};
  Object.defineProperty(hostileTimestamp, "toString", {
    enumerable: true,
    get() { getterCalls += 1; return () => "2026-12-20T12:30:00.000Z"; },
  });

  assert.throws(() => createAgentRun(request(), requester, { ...ctx, now: hostileTimestamp, policyDecision: "allow" }), /INVALID_NOW/);

  const pending = createAgentRun({ ...request(), risk: "deployment" }, requester, { ...ctx, policyDecision: "approval_required" });
  assert.throws(() => step(pending, "approve", approver, { approvalId: "approval-object-date", expiresAt: hostileTimestamp }), /INVALID_APPROVAL_EXPIRY/);

  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  assert.throws(() => step(queued, "start", worker, { leaseId: "lease-object-date", leaseExpiresAt: hostileTimestamp }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  }), /INVALID_AGENT_LEASE/);

  const running = step(queued, "start", worker, { leaseId: "lease-valid", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
  });
  const corruptedLease = { ...running, lease: { ...running.lease, expiresAt: hostileTimestamp } };
  assert.throws(() => step(corruptedLease, "complete", worker, { resultRef: "result-object-date" }, { leaseId: "lease-valid" }), /AGENT_LEASE_INVALID/);
  assert.equal(getterCalls, 0);
});

test("agent lifecycle requires string timestamps in persisted approvals and leases", () => {
  const pending = createAgentRun({ ...request(), risk: "deployment" }, requester, { ...ctx, policyDecision: "approval_required" });
  const approved = step(pending, "approve", approver, { approvalId: "approval-string-date", expiresAt: "2026-12-20T12:20:00.000Z" });
  const corruptedApproval = { ...approved, approval: { ...approved.approval, expiresAt: new String("2026-12-20T12:20:00.000Z") } };
  assert.throws(() => step(corruptedApproval, "start", worker, { leaseId: "lease-approval-date", leaseExpiresAt: "2026-12-20T12:10:00.000Z" }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true, approvalVerified: true, approvalId: "approval-string-date",
  }), /AGENT_APPROVAL_NOT_VALID/);
});


test("agent lifecycle rejects non-enumerable authority fields in request, actor and context", () => {
  const hiddenRequest = request();
  Object.defineProperty(hiddenRequest, "tenantId", {
    value: "tenant-1", enumerable: false, configurable: true,
  });
  assert.throws(() => createAgentRun(hiddenRequest, requester, {
    ...ctx, policyDecision: "allow",
  }), /INVALID_AGENT_REQUEST/);

  const hiddenActor = { ...requester };
  Object.defineProperty(hiddenActor, "role", {
    value: "member", enumerable: false, configurable: true,
  });
  assert.throws(() => createAgentRun(request(), hiddenActor, {
    ...ctx, policyDecision: "allow",
  }), /INVALID_AGENT_ACTOR/);

  const hiddenContext = { ...ctx, policyDecision: "allow" };
  Object.defineProperty(hiddenContext, "auditEventId", {
    value: "audit-1", enumerable: false, configurable: true,
  });
  assert.throws(() => createAgentRun(request(), requester, hiddenContext),
    /INVALID_AGENT_CONTEXT/);
});


test("agent lifecycle accepts only canonical UTC ISO timestamps for authority deadlines", () => {
  const invalidTimes = [
    "2026-02-30T12:00:00.000Z",
    "2026-12-20T12:00:00Z",
    "2026-12-20T13:00:00.000+01:00",
    "12/20/2026 12:00:00",
    "2026-12-20",
  ];
  for (const invalid of invalidTimes) {
    assert.throws(() => createAgentRun(request(), requester, {
      now: invalid, auditEventId: "audit-invalid-time", policyDecision: "allow",
    }), /INVALID_NOW/);
  }

  const pending = createAgentRun({ ...request(), risk: "deployment" }, requester, {
    ...ctx, policyDecision: "approval_required",
  });
  assert.throws(() => step(pending, "approve", approver, {
    approvalId: "approval-noncanonical", expiresAt: "2026-02-30T12:20:00.000Z",
  }), /INVALID_APPROVAL_EXPIRY/);

  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  assert.throws(() => step(queued, "start", worker, {
    leaseId: "lease-noncanonical", leaseExpiresAt: "2026-02-30T12:10:00.000Z",
  }, { killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true }), /INVALID_AGENT_LEASE/);
});


test("persisted approval state cannot be downgraded to bypass a required approval", () => {
  const pending = createAgentRun({ ...request(), risk: "deployment" }, requester, { ...ctx, policyDecision: "approval_required" });
  const approved = step(pending, "approve", approver, { approvalId: "approval-state-integrity", expiresAt: "2026-12-20T12:20:00.000Z" });
  const downgraded = { ...approved, approvalRequired: false };
  assert.throws(() => step(downgraded, "start", worker, {
    leaseId: "lease-approval-state", leaseExpiresAt: "2026-12-20T12:10:00.000Z",
  }, {
    killSwitchEnabled: false, policyDecision: "allow", budgetReserved: true,
    approvalVerified: true, approvalId: "approval-state-integrity",
  }), /AGENT_APPROVAL_STATE_INVALID/);
});

test("agent run approval state must be explicit and consistent with its lifecycle status", () => {
  const queued = createAgentRun(request(), requester, { ...ctx, policyDecision: "allow" });
  const missingFlag = { ...queued };
  delete missingFlag.approvalRequired;
  assert.throws(() => step(missingFlag, "cancel", requester, { reasonCode: "MEMBER_REQUEST" }), /INVALID_AGENT_APPROVAL_REQUIRED/);

  const pending = createAgentRun({ ...request(), risk: "deployment" }, requester, { ...ctx, policyDecision: "approval_required" });
  assert.throws(() => step({ ...pending, approval: { id: "unexpected" } }, "cancel", requester, {
    reasonCode: "MEMBER_REQUEST",
  }), /AGENT_APPROVAL_STATE_INVALID/);
  assert.throws(() => step({ ...queued, approval: { id: "orphaned-approval" } }, "cancel", requester, {
    reasonCode: "MEMBER_REQUEST",
  }), /AGENT_APPROVAL_STATE_INVALID/);
  assert.throws(() => step({ ...pending, status: "queued" }, "cancel", requester, {
    reasonCode: "MEMBER_REQUEST",
  }), /AGENT_APPROVAL_STATE_INVALID/);
});


test("agent execution input boundary normalizes hostile and revoked Proxy inspection failures", () => {
  const handlers = [
    { getPrototypeOf() { throw new Error("trap"); } },
    { ownKeys() { throw new Error("trap"); } },
    { getOwnPropertyDescriptor() { throw new Error("trap"); } },
  ];
  for (const handler of handlers) {
    const hostile = new Proxy({ ...request() }, handler);
    assert.throws(() => createAgentRun(hostile, requester, { ...ctx, policyDecision: "allow" }), {
      name: "TypeError", message: "INVALID_AGENT_REQUEST",
    });
  }
  const revoked = Proxy.revocable({ ...request() }, {});
  revoked.revoke();
  assert.throws(() => createAgentRun(revoked.proxy, requester, { ...ctx, policyDecision: "allow" }), {
    name: "TypeError", message: "INVALID_AGENT_REQUEST",
  });
});


test("agent run lifecycle rejects missing or non-canonical caller time", () => {
  const queued = createAgentRun(request(), requester, { auditEventId: "audit-1", policyDecision: "allow", now: ctx.now });
  assert.throws(() => transitionAgentRun(queued, { type: "cancel", reasonCode: "STOP" }, requester, { auditEventId: "audit-2" }), /INVALID_NOW/);
  assert.throws(() => transitionAgentRun(queued, { type: "cancel", reasonCode: "STOP" }, requester, { auditEventId: "audit-2", now: "2026-02-30T12:00:00.000Z" }), /INVALID_NOW/);
});
