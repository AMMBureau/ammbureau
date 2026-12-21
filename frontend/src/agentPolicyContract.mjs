const RISK = ["read", "write", "privileged", "destructive", "deployment"];

function deny(reason) {
  return Object.freeze({ decision: "deny", reason });
}

function nonEmpty(value) {
  return typeof value === "string" && value.trim() !== "";
}

/**
 * Evaluate a proposed agent tool action without executing it.
 * The caller must authenticate identities, verify approval signatures, reserve
 * budget atomically and persist the decision/audit event before tool execution.
 */
export function evaluateAgentAction(action, policy, context = {}) {
  if (!action || typeof action !== "object" || Array.isArray(action)) return deny("INVALID_ACTION");
  if (!policy || typeof policy !== "object" || Array.isArray(policy)) return deny("INVALID_POLICY");
  if (policy.killSwitchEnabled !== false) return deny("AGENT_KILL_SWITCH_ACTIVE");
  for (const field of ["tenantId", "actorId", "toolName", "requestId", "risk"]) {
    if (!nonEmpty(action[field])) return deny("MISSING_" + field.toUpperCase());
  }
  if (!nonEmpty(context.auditEventId)) return deny("AUDIT_EVENT_REQUIRED");
  if (action.targetTenantId !== undefined && action.targetTenantId !== action.tenantId) return deny("CROSS_TENANT_ACTION");
  if (!Array.isArray(policy.allowedTools) || !policy.allowedTools.includes(action.toolName)) return deny("TOOL_NOT_ALLOWLISTED");
  const riskIndex = RISK.indexOf(action.risk);
  const maxRiskIndex = RISK.indexOf(policy.maxRisk ?? "read");
  if (riskIndex < 0 || maxRiskIndex < 0 || riskIndex > maxRiskIndex) return deny("RISK_EXCEEDS_POLICY");
  const estimatedCost = action.estimatedCost ?? 0;
  if (!Number.isFinite(estimatedCost) || estimatedCost < 0) return deny("INVALID_COST");
  if (!Number.isFinite(policy.maxCostPerAction) || estimatedCost > policy.maxCostPerAction) return deny("ACTION_BUDGET_EXCEEDED");
  if (!Number.isFinite(context.remainingBudget) || estimatedCost > context.remainingBudget) return deny("TENANT_BUDGET_EXCEEDED");
  if (action.risk !== "read" && !nonEmpty(action.idempotencyKey)) return deny("IDEMPOTENCY_KEY_REQUIRED");

  const approvalRequired = action.requireHumanApproval === true ||
    (Array.isArray(policy.approvalRequiredFor) && policy.approvalRequiredFor.includes(action.risk));
  if (approvalRequired) {
    const approval = context.approval;
    if (!approval || approval.status !== "approved") return Object.freeze({ decision: "approval_required", reason: "HUMAN_APPROVAL_REQUIRED" });
    if (approval.requestId !== action.requestId || approval.tenantId !== action.tenantId ||
        approval.actorId !== action.actorId || approval.toolName !== action.toolName ||
        approval.risk !== action.risk || approval.idempotencyKey !== (action.idempotencyKey ?? null)) return deny("APPROVAL_SCOPE_MISMATCH");
    if (!nonEmpty(approval.approvedBy) || approval.approvedBy === action.actorId) return deny("INDEPENDENT_APPROVER_REQUIRED");
    const now = Date.parse(context.now ?? new Date().toISOString());
    const expiresAt = Date.parse(approval.expiresAt);
    if (!Number.isFinite(now) || !Number.isFinite(expiresAt) || expiresAt <= now) return deny("APPROVAL_EXPIRED_OR_INVALID");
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
