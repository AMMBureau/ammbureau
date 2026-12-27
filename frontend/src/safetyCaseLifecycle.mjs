import { snapshotPlainDataRecord } from "./plainDataContract.mjs";

const STAFF = new Set(["safety-officer", "safety-admin"]);
const ACTIONS = new Set(["warning", "temporary-restriction", "content-removal", "account-suspension", "no-action"]);

function requireText(value, field) {
  if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`);
}

function requireStaff(actor) {
  if (!actor || !STAFF.has(actor.role)) throw new Error("STAFF_ROLE_REQUIRED");
}

function requireAudit(context) {
  requireText(context?.auditEventId, "audit_event_id");
}

function requireStatus(record, allowed) {
  if (!allowed.includes(record.status)) throw new Error("INVALID_CASE_TRANSITION");
}

/**
 * Apply a safety-case state transition using evidence identifiers only.
 * The caller must commit the case mutation and audit/outbox event atomically.
 * Authentication, tenant scoping, evidence storage and independent review are server duties.
 */
export function transitionSafetyCase(record, command, actor, context = {}) {
  record = snapshotPlainDataRecord(record, "safety_case");
  command = snapshotPlainDataRecord(command, "safety_case_command");
  actor = snapshotPlainDataRecord(actor, "safety_case_actor");
  context = snapshotPlainDataRecord(context, "safety_case_context");
  for (const field of ["id", "tenantId", "reporterId", "subjectId", "status"]) requireText(record[field], field);
  requireText(actor?.id, "actor_id");
  requireAudit(context);
  if (context.now === undefined) throw new TypeError("SAFETY_CASE_NOW_REQUIRED");
  const now = context.now;
  requireText(now, "now");
  const parsedNow = Date.parse(now);
  if (!Number.isFinite(parsedNow) || new Date(parsedNow).toISOString() !== now) throw new TypeError("INVALID_NOW");
  const next = { ...record, updatedAt: now, lastAuditEventId: context.auditEventId };

  switch (command?.type) {
    case "triage":
      requireStatus(record, ["submitted"]);
      requireStaff(actor);
      next.status = "triaged";
      next.triagedBy = actor.id;
      break;
    case "assign":
      requireStatus(record, ["triaged", "investigating"]);
      requireStaff(actor);
      requireText(command.assigneeId, "assignee_id");
      next.assignedTo = command.assigneeId;
      break;
    case "investigate":
      requireStatus(record, ["triaged"]);
      requireStaff(actor);
      if (record.assignedTo && record.assignedTo !== actor.id && actor.role !== "safety-admin") throw new Error("ASSIGNED_REVIEWER_REQUIRED");
      next.status = "investigating";
      next.investigatedBy = actor.id;
      break;
    case "record-action":
      requireStatus(record, ["investigating"]);
      requireStaff(actor);
      if (record.assignedTo && record.assignedTo !== actor.id && actor.role !== "safety-admin") throw new Error("ASSIGNED_REVIEWER_REQUIRED");
      if (!ACTIONS.has(command.action)) throw new Error("INVALID_ENFORCEMENT_ACTION");
      if (!Array.isArray(command.evidenceIds) || command.evidenceIds.length === 0 || command.evidenceIds.some((id) => typeof id !== "string" || id.trim() === "")) {
        throw new Error("EVIDENCE_REFERENCES_REQUIRED");
      }
      next.status = "actioned";
      next.enforcement = { action: command.action, evidenceIds: [...new Set(command.evidenceIds)], actorId: actor.id, at: now };
      break;
    case "appeal":
      requireStatus(record, ["actioned"]);
      if (actor.id !== record.reporterId && actor.id !== record.subjectId) throw new Error("CASE_PARTY_REQUIRED");
      requireText(command.reasonCode, "appeal_reason_code");
      next.status = "appealed";
      next.appeal = { submittedBy: actor.id, reasonCode: command.reasonCode, submittedAt: now };
      break;
    case "resolve-appeal":
      requireStatus(record, ["appealed"]);
      if (!actor || actor.role !== "independent-reviewer") throw new Error("INDEPENDENT_REVIEWER_REQUIRED");
      if (!["uphold", "modify", "reverse"].includes(command.outcome)) throw new Error("INVALID_APPEAL_OUTCOME");
      requireText(command.reasonCode, "appeal_decision_reason_code");
      next.status = command.outcome === "reverse" ? "closed" : "actioned";
      next.appeal = { ...record.appeal, outcome: command.outcome, decidedBy: actor.id, reasonCode: command.reasonCode, decidedAt: now };
      break;
    case "close":
      requireStatus(record, ["triaged", "investigating"]);
      requireStaff(actor);
      requireText(command.reasonCode, "closure_reason_code");
      next.status = "closed";
      next.closedBy = actor.id;
      next.closureReasonCode = command.reasonCode;
      break;
    default:
      throw new Error("UNKNOWN_SAFETY_CASE_COMMAND");
  }
  return next;
}

export function isSafetyCaseClosed(status) {
  return status === "closed";
}
