import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAgentAction, isAgentActionAllowed } from "./agentPolicyContract.mjs";

const now = "2026-12-20T12:00:00.000Z";
const policy = () => ({
  killSwitchEnabled: false,
  allowedTools: ["member.lookup", "introduction.create"],
  maxRisk: "privileged",
  approvalRequiredFor: ["privileged", "destructive", "deployment"],
  maxCostPerAction: 5,
});
const action = (overrides = {}) => ({
  tenantId: "tenant-a",
  actorId: "agent-a",
  toolName: "member.lookup",
  requestId: "request-1",
  risk: "read",
  estimatedCost: 1,
  ...overrides,
});
const context = { auditEventId: "audit-1", remainingBudget: 10, now };

test("agent policy rejects inherited action, policy and context authority fields", () => {
  const inheritedAction = Object.assign(Object.create({ tenantId: "tenant-a", actorId: "agent-a", toolName: "member.lookup", requestId: "request-1", risk: "read" }), { estimatedCost: 1 });
  const inheritedPolicy = Object.assign(Object.create({ allowedTools: ["member.lookup"] }), { killSwitchEnabled: false, maxRisk: "privileged", maxCostPerAction: 5 });
  const inheritedContext = Object.assign(Object.create({ auditEventId: "audit-1" }), { remainingBudget: 10, now });
  assert.equal(evaluateAgentAction(inheritedAction, policy(), context).reason, "INVALID_ACTION");
  assert.equal(evaluateAgentAction(action(), inheritedPolicy, context).reason, "INVALID_POLICY");
  assert.equal(evaluateAgentAction(action(), policy(), inheritedContext).reason, "INVALID_CONTEXT");
});

test("agent policy rejects accessor-backed authority without invoking getters", () => {
  let invoked = false;
  const accessorAction = action();
  Object.defineProperty(accessorAction, "risk", { enumerable: true, get() { invoked = true; return "read"; } });
  assert.equal(evaluateAgentAction(accessorAction, policy(), context).reason, "INVALID_ACTION");
  assert.equal(invoked, false);

  const accessorPolicy = policy();
  Object.defineProperty(accessorPolicy, "allowedTools", { enumerable: true, get() { invoked = true; return ["member.lookup"]; } });
  assert.equal(evaluateAgentAction(action(), accessorPolicy, context).reason, "INVALID_POLICY");
  assert.equal(invoked, false);

  const accessorContext = { remainingBudget: 10, now };
  Object.defineProperty(accessorContext, "auditEventId", { enumerable: true, get() { invoked = true; return "audit-1"; } });
  assert.equal(evaluateAgentAction(action(), policy(), accessorContext).reason, "INVALID_CONTEXT");
  assert.equal(invoked, false);
});

test("agent policy rejects malformed allowlist arrays and unsafe approval records", () => {
  const customArray = Object.assign(["member.lookup"], { extra: true });
  assert.equal(evaluateAgentAction(action(), { ...policy(), allowedTools: customArray }, context).reason, "INVALID_POLICY");
  assert.equal(evaluateAgentAction(action(), { ...policy(), allowedTools: new Array(1) }, context).reason, "INVALID_POLICY");

  const proposed = action({ toolName: "introduction.create", risk: "privileged", idempotencyKey: "once" });
  const inheritedApproval = Object.assign(Object.create({ status: "approved" }), {
    requestId: "request-1", tenantId: "tenant-a", actorId: "agent-a", toolName: "introduction.create",
    risk: "privileged", idempotencyKey: "once", approvedBy: "human-reviewer", expiresAt: "2026-12-20T13:00:00.000Z",
  });
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, approval: inheritedApproval }).reason, "INVALID_APPROVAL");

  let invoked = false;
  const accessorApproval = {
    requestId: "request-1", tenantId: "tenant-a", actorId: "agent-a", toolName: "introduction.create",
    risk: "privileged", idempotencyKey: "once", approvedBy: "human-reviewer", expiresAt: "2026-12-20T13:00:00.000Z",
  };
  Object.defineProperty(accessorApproval, "status", { enumerable: true, get() { invoked = true; return "approved"; } });
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, approval: accessorApproval }).reason, "INVALID_APPROVAL");
  assert.equal(invoked, false);
});

test("allows a tenant-scoped allowlisted read and dry-run does not authorize execution", () => {
  const result = evaluateAgentAction(action(), policy(), context);
  assert.equal(result.decision, "allow");
  assert.equal(isAgentActionAllowed(result), true);
  const dryRun = evaluateAgentAction(action(), policy(), { ...context, dryRun: true });
  assert.equal(dryRun.decision, "dry-run");
  assert.equal(isAgentActionAllowed(dryRun), false);
});

test("kill switch, allowlist and tenant boundaries fail closed", () => {
  assert.equal(evaluateAgentAction(action(), { ...policy(), killSwitchEnabled: true }, context).reason, "AGENT_KILL_SWITCH_ACTIVE");
  assert.equal(evaluateAgentAction(action(), { ...policy(), killSwitchEnabled: undefined }, context).reason, "AGENT_KILL_SWITCH_ACTIVE");
  assert.equal(evaluateAgentAction(action(), policy(), context).decision, "allow");
  assert.equal(evaluateAgentAction(action({ toolName: "shell.exec" }), policy(), context).reason, "TOOL_NOT_ALLOWLISTED");
  assert.equal(evaluateAgentAction(action({ targetTenantId: "tenant-b" }), policy(), context).reason, "CROSS_TENANT_ACTION");
});

test("writes require idempotency and remain bounded by risk and budget", () => {
  assert.equal(evaluateAgentAction(action({ risk: "write", toolName: "introduction.create" }), policy(), context).reason, "IDEMPOTENCY_KEY_REQUIRED");
  assert.equal(evaluateAgentAction(action({ risk: "deployment", idempotencyKey: "once" }), policy(), context).reason, "RISK_EXCEEDS_POLICY");
  assert.equal(evaluateAgentAction(action({ estimatedCost: 6 }), policy(), context).reason, "ACTION_BUDGET_EXCEEDED");
  assert.equal(evaluateAgentAction(action({ estimatedCost: 2 }), policy(), { ...context, remainingBudget: 1 }).reason, "TENANT_BUDGET_EXCEEDED");
});

test("privileged actions require matching, unexpired, independent human approval", () => {
  const proposed = action({ toolName: "introduction.create", risk: "privileged", idempotencyKey: "once" });
  assert.equal(evaluateAgentAction(proposed, policy(), context).decision, "approval_required");
  const approval = {
    status: "approved", requestId: "request-1", tenantId: "tenant-a", actorId: "agent-a",
    toolName: "introduction.create", risk: "privileged", idempotencyKey: "once", approvedBy: "human-reviewer", expiresAt: "2026-12-20T13:00:00.000Z",
  };
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, approval }).decision, "allow");
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, approval: { ...approval, tenantId: "tenant-b" } }).reason, "APPROVAL_SCOPE_MISMATCH");
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, approval: { ...approval, risk: "read" } }).reason, "APPROVAL_SCOPE_MISMATCH");
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, approval: { ...approval, idempotencyKey: "different-operation" } }).reason, "APPROVAL_SCOPE_MISMATCH");
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, approval: { ...approval, approvedBy: "agent-a" } }).reason, "INDEPENDENT_APPROVER_REQUIRED");
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, approval: { ...approval, expiresAt: "2026-12-20T11:00:00.000Z" } }).reason, "APPROVAL_EXPIRED_OR_INVALID");
});

test("missing audit evidence, malformed policy and invalid cost are denied", () => {
  assert.equal(evaluateAgentAction(action(), policy(), { remainingBudget: 10 }).reason, "AUDIT_EVENT_REQUIRED");
  assert.equal(evaluateAgentAction(action(), { ...policy(), maxCostPerAction: Infinity }, context).reason, "INVALID_POLICY");
  assert.equal(evaluateAgentAction(action({ estimatedCost: -1 }), policy(), context).reason, "INVALID_COST");
  assert.equal(evaluateAgentAction(null, policy(), context).reason, "INVALID_ACTION");
});


test("approval policy rejects coercible object timestamps without invoking getters", () => {
  let getterCalls = 0;
  const hostileTimestamp = {};
  Object.defineProperty(hostileTimestamp, "toString", {
    enumerable: true,
    get() { getterCalls += 1; return () => "2026-12-20T13:00:00.000Z"; },
  });
  const proposed = action({ toolName: "introduction.create", risk: "privileged", idempotencyKey: "once" });
  const approval = {
    status: "approved", requestId: "request-1", tenantId: "tenant-a", actorId: "agent-a",
    toolName: "introduction.create", risk: "privileged", idempotencyKey: "once",
    approvedBy: "human-reviewer", expiresAt: "2026-12-20T13:00:00.000Z",
  };
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, approval: { ...approval, expiresAt: hostileTimestamp } }).reason, "APPROVAL_EXPIRED_OR_INVALID");
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, now: hostileTimestamp, approval }).reason, "APPROVAL_EXPIRED_OR_INVALID");
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, approval: { ...approval, expiresAt: new String(approval.expiresAt) } }).reason, "APPROVAL_EXPIRED_OR_INVALID");
  assert.equal(getterCalls, 0);
});


test("agent policy rejects non-enumerable authority fields in action, policy, context and approval", () => {
  const hiddenAction = action();
  Object.defineProperty(hiddenAction, "tenantId", { value: "tenant-a", enumerable: false });
  assert.equal(evaluateAgentAction(hiddenAction, policy(), context).reason, "INVALID_ACTION");

  const hiddenPolicy = policy();
  Object.defineProperty(hiddenPolicy, "killSwitchEnabled", { value: false, enumerable: false });
  assert.equal(evaluateAgentAction(action(), hiddenPolicy, context).reason, "INVALID_POLICY");

  const hiddenContext = { ...context };
  Object.defineProperty(hiddenContext, "auditEventId", { value: "audit-1", enumerable: false });
  assert.equal(evaluateAgentAction(action(), policy(), hiddenContext).reason, "INVALID_CONTEXT");

  const proposed = action({ toolName: "introduction.create", risk: "privileged", idempotencyKey: "once" });
  const approval = {
    status: "approved", requestId: "request-1", tenantId: "tenant-a", actorId: "agent-a",
    toolName: "introduction.create", risk: "privileged", idempotencyKey: "once",
    approvedBy: "human-reviewer", expiresAt: "2026-12-20T13:00:00.000Z",
  };
  Object.defineProperty(approval, "status", { value: "approved", enumerable: false });
  assert.equal(evaluateAgentAction(proposed, policy(), { ...context, approval }).reason, "INVALID_APPROVAL");
});

test("agent policy allowlists reject non-enumerable numeric entries", () => {
  const hiddenAllowedTools = ["member.lookup"];
  Object.defineProperty(hiddenAllowedTools, "0", { value: "member.lookup", enumerable: false });
  assert.equal(evaluateAgentAction(action(), { ...policy(), allowedTools: hiddenAllowedTools }, context).reason, "INVALID_POLICY");

  const hiddenApprovalRisks = ["privileged"];
  Object.defineProperty(hiddenApprovalRisks, "0", { value: "privileged", enumerable: false });
  assert.equal(evaluateAgentAction(action(), { ...policy(), approvalRequiredFor: hiddenApprovalRisks }, context).reason, "INVALID_POLICY");
});

test("agent policy rejects malformed approval intent flags instead of silently treating them as false", () => {
  assert.equal(evaluateAgentAction(action({ requireHumanApproval: "true" }), policy(), context).reason, "INVALID_ACTION");
  assert.equal(evaluateAgentAction(action({ requireHumanApproval: 1 }), policy(), context).reason, "INVALID_ACTION");
  assert.equal(evaluateAgentAction(action({ idempotencyKey: "" }), policy(), context).reason, "INVALID_ACTION");
  assert.equal(evaluateAgentAction(action({ targetTenantId: "" }), policy(), context).reason, "INVALID_ACTION");
  assert.equal(evaluateAgentAction(action({ targetTenantId: "tenant-b" }), policy(), context).reason, "CROSS_TENANT_ACTION");
});

test("agent policy rejects invalid risk entries and budget policy values", () => {
  assert.equal(evaluateAgentAction(action(), { ...policy(), approvalRequiredFor: ["privileged", "unknown"] }, context).reason, "INVALID_POLICY");
  assert.equal(evaluateAgentAction(action(), { ...policy(), maxRisk: "superuser" }, context).reason, "INVALID_POLICY");
  assert.equal(evaluateAgentAction(action(), { ...policy(), maxCostPerAction: -1 }, context).reason, "INVALID_POLICY");
  assert.equal(evaluateAgentAction(action(), policy(), { ...context, remainingBudget: -1 }).reason, "INVALID_BUDGET");
  assert.equal(evaluateAgentAction(action(), policy(), { ...context, dryRun: "true" }).reason, "INVALID_CONTEXT");
  assert.equal(evaluateAgentAction(action(), policy(), { ...context, dryRun: false }).decision, "allow");
});

test("approval-required flag cannot be smuggled through boxed or coercible boolean values", () => {
  assert.equal(evaluateAgentAction(action({ requireHumanApproval: new Boolean(true) }), policy(), context).reason, "INVALID_ACTION");
});


test("approval timestamps require canonical UTC ISO and reject normalized calendar dates", () => {
  const proposed = action({ toolName: "introduction.create", risk: "privileged", idempotencyKey: "once" });
  const approval = {
    status: "approved", requestId: "request-1", tenantId: "tenant-a", actorId: "agent-a",
    toolName: "introduction.create", risk: "privileged", idempotencyKey: "once",
    approvedBy: "human-reviewer", expiresAt: "2026-12-20T13:00:00.000Z",
  };
  for (const expiresAt of [
    "2026-12-20T13:00:00+00:00",
    "2026-12-20T15:00:00.000+02:00",
    "2026-02-30T13:00:00.000Z",
    "2026-12-20",
  ]) {
    assert.equal(
      evaluateAgentAction(proposed, policy(), { ...context, approval: { ...approval, expiresAt } }).reason,
      "APPROVAL_EXPIRED_OR_INVALID",
    );
  }
  for (const now of ["2026-12-20T12:00:00+00:00", "2026-02-30T12:00:00.000Z"]) {
    assert.equal(
      evaluateAgentAction(proposed, policy(), { ...context, now, approval }).reason,
      "APPROVAL_EXPIRED_OR_INVALID",
    );
  }
});


test("agent policy snapshots Proxy records and allowlists without invoking get traps", () => {
  let reads = 0;
  const hostile = (value) => new Proxy(value, { get() { reads += 1; throw new Error("get trap invoked"); } });
  const result = evaluateAgentAction(
    hostile(action()),
    hostile({ ...policy(), allowedTools: hostile(["member.lookup", "introduction.create"]), approvalRequiredFor: hostile(["privileged", "destructive", "deployment"]) }),
    hostile(context),
  );
  assert.equal(result.decision, "allow");
  assert.equal(reads, 0);
});

test("agent approval Proxy records are snapshotted without invoking get traps", () => {
  let reads = 0;
  const proposed = action({ toolName: "introduction.create", risk: "privileged", idempotencyKey: "once" });
  const approval = {
    status: "approved", requestId: "request-1", tenantId: "tenant-a", actorId: "agent-a",
    toolName: "introduction.create", risk: "privileged", idempotencyKey: "once",
    approvedBy: "human-reviewer", expiresAt: "2026-12-20T13:00:00.000Z",
  };
  const result = evaluateAgentAction(proposed, policy(), {
    ...context,
    approval: new Proxy(approval, { get() { reads += 1; throw new Error("approval get trap invoked"); } }),
  });
  assert.equal(result.decision, "allow");
  assert.equal(reads, 0);
});

test("revoked agent policy Proxy records and arrays fail closed", () => {
  const revokedAction = Proxy.revocable(action(), {});
  revokedAction.revoke();
  assert.equal(evaluateAgentAction(revokedAction.proxy, policy(), context).reason, "INVALID_ACTION");
  const revokedTools = Proxy.revocable(["member.lookup"], {});
  revokedTools.revoke();
  assert.equal(evaluateAgentAction(action(), { ...policy(), allowedTools: revokedTools.proxy }, context).reason, "INVALID_POLICY");
});


test("approval policy requires caller-supplied canonical UTC time instead of machine clock", () => {
  const proposed = action({ toolName: "introduction.create", risk: "privileged", idempotencyKey: "once" });
  const approval = {
    status: "approved", requestId: "request-1", tenantId: "tenant-a", actorId: "agent-a",
    toolName: "introduction.create", risk: "privileged", idempotencyKey: "once",
    approvedBy: "human-reviewer", expiresAt: "2026-12-20T13:00:00.000Z",
  };
  assert.equal(evaluateAgentAction(proposed, policy(), { auditEventId: "audit-1", remainingBudget: 10, approval }).reason,
    "APPROVAL_EXPIRED_OR_INVALID");
});
