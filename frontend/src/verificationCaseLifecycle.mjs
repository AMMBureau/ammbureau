import { snapshotPlainDataRecord } from "./plainDataContract.mjs";

const REVIEWERS = new Set(["verification-reviewer", "verification-admin"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function reviewer(actor) { if (!actor || !REVIEWERS.has(actor.role)) throw new Error("VERIFICATION_REVIEWER_REQUIRED"); }
function state(record, allowed) { if (!allowed.includes(record.status)) throw new Error("INVALID_VERIFICATION_TRANSITION"); }

/**
 * Pure verification case transitions using opaque evidence references only.
 * Identity/document processing, storage, encryption, vendor checks, tenant
 * authorization and transactional audit are responsibilities of server services.
 */
export function transitionVerificationCase(record, command, actor, context = {}) {
  record = snapshotPlainDataRecord(record, "verification_case");
  command = snapshotPlainDataRecord(command, "verification_command");
  actor = snapshotPlainDataRecord(actor, "verification_actor");
  context = snapshotPlainDataRecord(context, "verification_context");
  for (const key of ["id", "tenantId", "memberId", "verificationType", "status"]) text(record[key], key);
  text(actor?.id, "actor_id");
  text(actor?.tenantId, "actor_tenant_id");
  if (actor.tenantId !== record.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  audit(context);
  if (context.now === undefined) throw new TypeError("VERIFICATION_CASE_NOW_REQUIRED");
  const now = context.now;
  const parsedNow = Date.parse(now);
  if (!Number.isFinite(parsedNow) || new Date(parsedNow).toISOString() !== now) throw new TypeError("INVALID_NOW");
  const next = { ...record, updatedAt: now, lastAuditEventId: context.auditEventId };
  switch (command?.type) {
    case "start-review":
      state(record, ["submitted", "needs_information"]); reviewer(actor);
      if (actor.id === record.memberId) throw new Error("SELF_REVIEW_NOT_ALLOWED");
      if (record.assignedTo && record.assignedTo !== actor.id && actor.role !== "verification-admin") throw new Error("ASSIGNED_REVIEWER_REQUIRED");
      next.status = "in_review"; next.assignedTo = actor.id; next.reviewStartedAt = now; break;
    case "request-information":
      state(record, ["in_review"]); reviewer(actor);
      if (record.assignedTo !== actor.id && actor.role !== "verification-admin") throw new Error("ASSIGNED_REVIEWER_REQUIRED");
      text(command.reasonCode, "reason_code");
      if (!Number.isFinite(Date.parse(command.dueAt)) || Date.parse(command.dueAt) <= Date.parse(now)) throw new Error("INVALID_INFORMATION_DUE_DATE");
      next.status = "needs_information"; next.informationRequest = { reasonCode: command.reasonCode, dueAt: command.dueAt, requestedBy: actor.id }; break;
    case "submit-information":
      state(record, ["needs_information"]);
      if (actor.id !== record.memberId) throw new Error("VERIFICATION_SUBJECT_REQUIRED");
      if (!Array.isArray(command.evidenceRefs) || command.evidenceRefs.length === 0 || command.evidenceRefs.some((ref) => typeof ref !== "string" || !ref.trim())) throw new Error("EVIDENCE_REFERENCES_REQUIRED");
      next.status = "submitted"; next.submittedEvidenceRefs = [...new Set(command.evidenceRefs)]; next.resubmittedAt = now; break;
    case "approve":
    case "reject":
      state(record, ["in_review"]); reviewer(actor);
      if (record.assignedTo !== actor.id && actor.role !== "verification-admin") throw new Error("ASSIGNED_REVIEWER_REQUIRED");
      if (!Array.isArray(command.evidenceRefs) || command.evidenceRefs.length === 0 || command.evidenceRefs.some((ref) => typeof ref !== "string" || !ref.trim())) throw new Error("EVIDENCE_REFERENCES_REQUIRED");
      text(command.reasonCode, "decision_reason_code");
      next.status = command.type === "approve" ? "approved" : "rejected";
      next.decision = { outcome: command.type, reasonCode: command.reasonCode, evidenceRefs: [...new Set(command.evidenceRefs)], reviewerId: actor.id, decidedAt: now };
      break;
    case "appeal":
      state(record, ["rejected"]);
      if (actor.id !== record.memberId) throw new Error("VERIFICATION_SUBJECT_REQUIRED");
      text(command.reasonCode, "appeal_reason_code");
      next.status = "appealed"; next.appeal = { reasonCode: command.reasonCode, submittedAt: now, submittedBy: actor.id }; break;
    case "resolve-appeal":
      state(record, ["appealed"]);
      if (actor.role !== "independent-reviewer") throw new Error("INDEPENDENT_REVIEWER_REQUIRED");
      if (actor.id === record.decision?.reviewerId) throw new Error("ORIGINAL_REVIEWER_CANNOT_HEAR_APPEAL");
      if (!["uphold", "reverse", "remand"].includes(command.outcome)) throw new Error("INVALID_APPEAL_OUTCOME");
      text(command.reasonCode, "appeal_decision_reason_code");
      next.status = command.outcome === "reverse" ? "approved" : command.outcome === "remand" ? "submitted" : "rejected";
      next.appeal = { ...record.appeal, outcome: command.outcome, reasonCode: command.reasonCode, decidedBy: actor.id, decidedAt: now }; break;
    case "expire":
      if (actor.role !== "system") throw new Error("SYSTEM_ACTOR_REQUIRED");
      state(record, ["submitted", "needs_information", "in_review"]);
      if (!Number.isFinite(Date.parse(record.expiresAt)) || Date.parse(record.expiresAt) > Date.parse(now)) throw new Error("VERIFICATION_NOT_EXPIRED");
      next.status = "expired"; next.expiredAt = now; break;
    default: throw new Error("UNKNOWN_VERIFICATION_COMMAND");
  }
  const currentVersion = record.version ?? 0;
  if (!Number.isSafeInteger(currentVersion) || currentVersion < 0) throw new Error("INVALID_VERIFICATION_VERSION");
  if (!Number.isSafeInteger(command.expectedVersion) || command.expectedVersion < 0) throw new Error("EXPECTED_VERIFICATION_VERSION_REQUIRED");
  if (command.expectedVersion !== currentVersion) throw new Error("VERIFICATION_VERSION_CONFLICT");
  next.version = currentVersion + 1;
  return next;
}
