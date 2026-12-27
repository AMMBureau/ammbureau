import { snapshotPlainDataRecord } from "./plainDataContract.mjs";
const PLATFORM_ROLES = new Set(["platform-admin", "system"]);

function requireText(value, field) {
  if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`);
}

function requirePlatformRole(actor) {
  if (!actor || !PLATFORM_ROLES.has(actor.role)) throw new Error("PLATFORM_ROLE_REQUIRED");
}

function requireAudit(context) {
  requireText(context?.auditEventId, "audit_event_id");
}

/**
 * Apply a guarded tenant lifecycle transition.
 * Tenant state, membership and deletion must be persisted transactionally;
 * all flags/evidence must be verified by trusted server-side services.
 */
export function transitionTenant(record, command, actor, context = {}) {
  record = snapshotPlainDataRecord(record, "tenant");
  command = snapshotPlainDataRecord(command, "tenant_command");
  actor = snapshotPlainDataRecord(actor, "tenant_actor");
  context = snapshotPlainDataRecord(context, "tenant_context");
  for (const field of ["id", "status"]) requireText(record[field], field);
  requireText(actor?.id, "actor_id");
  requireAudit(context);
  if (context.now === undefined) throw new TypeError("TENANT_NOW_REQUIRED");
  const now = context.now;
  requireText(now, "now");
  const parsedNow = Date.parse(now);
  if (!Number.isFinite(parsedNow) || new Date(parsedNow).toISOString() !== now) throw new TypeError("INVALID_NOW");
  const next = { ...record, updatedAt: now, lastAuditEventId: context.auditEventId };

  switch (command?.type) {
    case "activate": {
      requirePlatformRole(actor);
      if (record.status !== "provisioning") throw new Error("TENANT_ACTIVATION_NOT_ALLOWED");
      const checks = context.readiness ?? {};
      const readiness = snapshotPlainDataRecord(checks, "tenant_readiness");
      for (const gate of ["ownerAssigned", "policyConfigured", "domainVerified", "backupConfigured", "tenantIsolationVerified"]) {
        if (readiness[gate] !== true) throw new Error("TENANT_READINESS_MISSING:" + gate);
      }
      next.status = "active";
      next.activatedAt = now;
      next.activatedBy = actor.id;
      break;
    }
    case "suspend":
      requirePlatformRole(actor);
      if (record.status !== "active") throw new Error("TENANT_SUSPENSION_NOT_ALLOWED");
      requireText(command.reasonCode, "reason_code");
      next.status = "suspended";
      next.suspension = { reasonCode: command.reasonCode, actorId: actor.id, at: now };
      break;
    case "reinstate":
      requirePlatformRole(actor);
      if (record.status !== "suspended") throw new Error("TENANT_REINSTATEMENT_NOT_ALLOWED");
      requireText(command.remediationEvidenceId, "remediation_evidence_id");
      next.status = "active";
      next.reinstatedAt = now;
      next.reinstatedBy = actor.id;
      next.remediationEvidenceId = command.remediationEvidenceId;
      break;
    case "begin-offboarding":
      requirePlatformRole(actor);
      if (!["active", "suspended"].includes(record.status)) throw new Error("TENANT_OFFBOARDING_NOT_ALLOWED");
      requireText(command.approvalId, "offboarding_approval_id");
      if (context.memberExportVerified !== true || context.retentionPolicyResolved !== true) throw new Error("TENANT_OFFBOARDING_GATES_INCOMPLETE");
      next.status = "offboarding";
      next.offboarding = { approvalId: command.approvalId, startedBy: actor.id, startedAt: now };
      break;
    case "complete-deletion":
      if (actor.role !== "system" || record.status !== "offboarding") throw new Error("TENANT_DELETION_NOT_ALLOWED");
      requireText(command.deletionReceiptId, "deletion_receipt_id");
      if (context.backupsPurged !== true || context.legalHoldActive !== false) throw new Error("TENANT_DELETION_GATES_INCOMPLETE");
      next.status = "deleted";
      next.deletion = { receiptId: command.deletionReceiptId, completedAt: now };
      break;
    default:
      throw new Error("UNKNOWN_TENANT_COMMAND");
  }
  return next;
}

export function isTenantOperational(status) {
  return status === "active";
}
