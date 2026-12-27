import { snapshotPlainDataRecord } from "./plainDataContract.mjs";

const STAFF = new Set(["support-agent", "support-admin"]);
const TERMINAL = new Set(["closed"]);

function text(value, field) {
  if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`);
}
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function staff(actor) { if (!actor || !STAFF.has(actor.role)) throw new Error("SUPPORT_STAFF_REQUIRED"); }
function state(record, allowed) { if (!allowed.includes(record.status)) throw new Error("INVALID_SUPPORT_TRANSITION"); }

/**
 * Pure support-case transitions. The API must authenticate actors, derive tenant
 * scope from trusted session context, persist transitions and audit atomically,
 * and store private content in access-controlled storage.
 */
export function transitionSupportCase(record, command, actor, context = {}) {
  record = snapshotPlainDataRecord(record, "support_case");
  command = snapshotPlainDataRecord(command, "support_command");
  actor = snapshotPlainDataRecord(actor, "support_actor");
  context = snapshotPlainDataRecord(context, "support_context");
  for (const key of ["id", "tenantId", "requesterId", "status"]) text(record[key], key);
  text(actor?.id, "actor_id");
  text(actor?.tenantId, "actor_tenant_id");
  if (actor.tenantId !== record.tenantId && actor.role !== "platform-admin") throw new Error("TENANT_SCOPE_MISMATCH");
  audit(context);
  if (context.now === undefined) throw new TypeError("SUPPORT_CASE_NOW_REQUIRED");
  const now = context.now;
  text(now, "now");
  const parsedNow = Date.parse(now);
  if (!Number.isFinite(parsedNow) || new Date(parsedNow).toISOString() !== now) throw new TypeError("INVALID_NOW");
  const next = { ...record, updatedAt: now, lastAuditEventId: context.auditEventId };
  switch (command.type) {
    case "triage":
      state(record, ["submitted"]); staff(actor);
      next.status = "triaged"; next.triagedBy = actor.id; break;
    case "assign":
      state(record, ["triaged", "open", "in_progress"]); staff(actor);
      text(command.assigneeId, "assignee_id");
      if (context.assigneeTenantId !== record.tenantId) throw new Error("ASSIGNEE_TENANT_MISMATCH");
      next.assignedTo = command.assigneeId; break;
    case "start":
      state(record, ["triaged", "open"]); staff(actor);
      if (record.assignedTo && record.assignedTo !== actor.id && actor.role !== "support-admin") throw new Error("ASSIGNED_AGENT_REQUIRED");
      next.status = "in_progress"; next.startedBy = actor.id; break;
    case "wait":
      state(record, ["in_progress"]); staff(actor);
      if (!["member", "internal"].includes(command.waitingFor)) throw new Error("INVALID_WAITING_PARTY");
      text(command.reasonCode, "reason_code");
      next.status = command.waitingFor === "member" ? "waiting_member" : "waiting_internal";
      next.waiting = { party: command.waitingFor, reasonCode: command.reasonCode, at: now }; break;
    case "resume":
      state(record, ["waiting_member", "waiting_internal"]); staff(actor);
      next.status = "in_progress"; next.resumedAt = now; break;
    case "escalate":
      state(record, ["triaged", "open", "in_progress", "waiting_member", "waiting_internal"]); staff(actor);
      text(command.reasonCode, "reason_code");
      next.priority = "urgent"; next.escalation = { reasonCode: command.reasonCode, actorId: actor.id, at: now }; break;
    case "resolve":
      state(record, ["in_progress", "waiting_member", "waiting_internal"]); staff(actor);
      text(command.resolutionCode, "resolution_code");
      next.status = "resolved"; next.resolution = { code: command.resolutionCode, actorId: actor.id, at: now }; break;
    case "close":
      state(record, ["resolved"]); staff(actor);
      next.status = "closed"; next.closedAt = now; next.closedBy = actor.id; break;
    case "reopen":
      state(record, ["resolved", "closed"]);
      if (actor.id !== record.requesterId && !STAFF.has(actor.role)) throw new Error("SUPPORT_PARTY_REQUIRED");
      text(command.reasonCode, "reason_code");
      next.status = "open"; next.reopen = { reasonCode: command.reasonCode, actorId: actor.id, at: now }; break;
    default: throw new Error("UNKNOWN_SUPPORT_COMMAND");
  }
  return next;
}
export function isSupportCaseTerminal(status) { return typeof status === "string" && TERMINAL.has(status); }
