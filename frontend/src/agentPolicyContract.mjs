const RISK = ["read", "write", "privileged", "destructive", "deployment"];

function deny(reason) {
  return Object.freeze({ decision: "deny", reason });
}

function isTimestamp(value) { if (typeof value !== "string") return false; const parsed = Date.parse(value); return Number.isFinite(parsed) && new Date(parsed).toISOString() === value; }
function nonEmpty(value) { return typeof value === "string" && value.trim() !== ""; }

function snapshotRecord(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string") return null;
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
      Object.defineProperty(snapshot, key, { value: descriptor.value, enumerable: true, writable: false, configurable: false });
    }
    return snapshot;
  } catch {
    return null;
  }
}

function snapshotStringArray(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0) return null;
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(value);
    const result = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable ||
          typeof descriptor.value !== "string") return null;
      result.push(descriptor.value);
    }
    for (const key of keys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(0|[1-9]\\d*)$/.test(key) || Number(key) >= length) return null;
    }
    return result;
  } catch {
    return null;
  }
}

function includesString(values, expected) {
  for (let index = 0; index < values.length; index += 1) {
    if (values[index] === expected) return true;
  }
  return false;
}

/**
 * Evaluate a proposed agent tool action without executing it.
 * The caller must authenticate identities, verify approval signatures, reserve
 * budget atomically and persist the decision/audit event before tool execution.
 */
export function evaluateAgentAction(action, policy, context = {}) {
  action = snapshotRecord(action);
  policy = snapshotRecord(policy);
  context = snapshotRecord(context);
  if (!action) return deny("INVALID_ACTION");
  if (!policy) return deny("INVALID_POLICY");
  if (!context) return deny("INVALID_CONTEXT");
  const allowedTools = snapshotStringArray(policy.allowedTools);
  const approvalRequiredFor = policy.approvalRequiredFor === undefined ? undefined : snapshotStringArray(policy.approvalRequiredFor);
  if (!allowedTools || (policy.approvalRequiredFor !== undefined && !approvalRequiredFor)) return deny("INVALID_POLICY");
  if (approvalRequiredFor?.some((risk) => !RISK.includes(risk))) return deny("INVALID_POLICY");
  if (policy.maxRisk !== undefined && !RISK.includes(policy.maxRisk)) return deny("INVALID_POLICY");
  if (!Number.isFinite(policy.maxCostPerAction) || policy.maxCostPerAction < 0) return deny("INVALID_POLICY");
  if (context.dryRun !== undefined && typeof context.dryRun !== "boolean") return deny("INVALID_CONTEXT");
  if (policy.killSwitchEnabled !== false) return deny("AGENT_KILL_SWITCH_ACTIVE");
  for (const field of ["tenantId", "actorId", "toolName", "requestId", "risk"]) {
    if (!nonEmpty(action[field])) return deny("MISSING_" + field.toUpperCase());
  }
  if (action.requireHumanApproval !== undefined && typeof action.requireHumanApproval !== "boolean") return deny("INVALID_ACTION");
  if (action.targetTenantId !== undefined && !nonEmpty(action.targetTenantId)) return deny("INVALID_ACTION");
  if (action.idempotencyKey !== undefined && !nonEmpty(action.idempotencyKey)) return deny("INVALID_ACTION");
  if (!nonEmpty(context.auditEventId)) return deny("AUDIT_EVENT_REQUIRED");
  if (action.targetTenantId !== undefined && action.targetTenantId !== action.tenantId) return deny("CROSS_TENANT_ACTION");
  if (!includesString(allowedTools, action.toolName)) return deny("TOOL_NOT_ALLOWLISTED");
  const riskIndex = RISK.indexOf(action.risk);
  const maxRiskIndex = RISK.indexOf(policy.maxRisk ?? "read");
  if (riskIndex < 0 || maxRiskIndex < 0 || riskIndex > maxRiskIndex) return deny("RISK_EXCEEDS_POLICY");
  const estimatedCost = action.estimatedCost ?? 0;
  if (!Number.isFinite(estimatedCost) || estimatedCost < 0) return deny("INVALID_COST");
  if (estimatedCost > policy.maxCostPerAction) return deny("ACTION_BUDGET_EXCEEDED");
  if (!Number.isFinite(context.remainingBudget) || context.remainingBudget < 0) return deny("INVALID_BUDGET");
  if (estimatedCost > context.remainingBudget) return deny("TENANT_BUDGET_EXCEEDED");
  if (action.risk !== "read" && !nonEmpty(action.idempotencyKey)) return deny("IDEMPOTENCY_KEY_REQUIRED");

  const approvalRequired = action.requireHumanApproval === true ||
    (approvalRequiredFor !== undefined && includesString(approvalRequiredFor, action.risk));
  if (approvalRequired) {
    const approval = context.approval === undefined ? undefined : snapshotRecord(context.approval);
    if (!approval) return Object.freeze({ decision: "approval_required", reason: "HUMAN_APPROVAL_REQUIRED" });
    if (!approval) return deny("INVALID_APPROVAL");
    if (approval.status !== "approved") return Object.freeze({ decision: "approval_required", reason: "HUMAN_APPROVAL_REQUIRED" });
    if (approval.requestId !== action.requestId || approval.tenantId !== action.tenantId ||
        approval.actorId !== action.actorId || approval.toolName !== action.toolName ||
        approval.risk !== action.risk || approval.idempotencyKey !== (action.idempotencyKey ?? null)) return deny("APPROVAL_SCOPE_MISMATCH");
    if (!nonEmpty(approval.approvedBy) || approval.approvedBy === action.actorId) return deny("INDEPENDENT_APPROVER_REQUIRED");
    const nowValue = context.now ?? new Date().toISOString();
    if (!isTimestamp(nowValue) || !isTimestamp(approval.expiresAt)) return deny("APPROVAL_EXPIRED_OR_INVALID");
    const now = Date.parse(nowValue);
    const expiresAt = Date.parse(approval.expiresAt);
    if (expiresAt <= now) return deny("APPROVAL_EXPIRED_OR_INVALID");
  }

  return Object.freeze({
    decision: context.dryRun === true ? "dry-run" : "allow",
    reason: context.dryRun === true ? "POLICY_CHECK_ONLY" : "POLICY_APPROVED",
    tenantId: action.tenantId,
    toolName: action.toolName,
    requestId: action.requestId,
    auditEventId: context.auditEventId,
    estimatedCost,
  });
}

export function isAgentActionAllowed(result) {
  return result?.decision === "allow";
}
