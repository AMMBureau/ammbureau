import { snapshotPlainDataRecord } from "./plainDataContract.mjs";

const STAFF = new Set(["chapter-admin", "chapter-organizer"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function staff(actor) { if (!actor || !STAFF.has(actor.role)) throw new Error("CHAPTER_STAFF_REQUIRED"); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }

/**
 * Pure chapter-event lifecycle. The API must derive tenant/chapter scope from
 * authenticated membership, enforce publication policy, reserve capacity
 * atomically and commit event/registration/audit writes transactionally.
 */
export function transitionChapterEvent(record, command, actor, context = {}) {
  record = snapshotPlainDataRecord(record, "chapter_event");
  command = snapshotPlainDataRecord(command, "chapter_event_command");
  actor = snapshotPlainDataRecord(actor, "chapter_actor");
  context = snapshotPlainDataRecord(context, "chapter_event_context");
  for (const key of ["id", "tenantId", "chapterId", "status"]) text(record[key], key);
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id"); text(actor?.chapterId, "actor_chapter_id");
  if (actor.tenantId !== record.tenantId || actor.chapterId !== record.chapterId) throw new Error("CHAPTER_SCOPE_MISMATCH");
  audit(context);
  const now = context.now;
  text(now, "now");
  const parsedNow = Date.parse(now);
  if (!Number.isFinite(parsedNow) || new Date(parsedNow).toISOString() !== now) throw new TypeError("INVALID_NOW");
  const next = { ...record, updatedAt: now, lastAuditEventId: context.auditEventId };
  switch (command?.type) {
    case "publish":
      staff(actor);
      if (record.status !== "draft") throw new Error("EVENT_PUBLISH_NOT_ALLOWED");
      for (const key of ["title", "startsAt", "endsAt"]) text(record[key], key);
      if (!Number.isFinite(Date.parse(record.startsAt)) || !Number.isFinite(Date.parse(record.endsAt)) || Date.parse(record.endsAt) <= Date.parse(record.startsAt)) throw new Error("INVALID_EVENT_WINDOW");
      if (Date.parse(record.startsAt) <= Date.parse(now)) throw new Error("EVENT_START_MUST_BE_FUTURE");
      if (!Number.isInteger(record.capacity) || record.capacity < 1) throw new Error("INVALID_EVENT_CAPACITY");
      next.status = "published"; next.publishedAt = now; next.publishedBy = actor.id; break;
    case "cancel":
      staff(actor);
      if (record.status !== "published") throw new Error("EVENT_CANCEL_NOT_ALLOWED");
      text(command.reasonCode, "reason_code");
      next.status = "canceled"; next.cancellation = { reasonCode: command.reasonCode, actorId: actor.id, at: now }; break;
    case "register":
      if (record.status !== "published" || record.registrationClosedAt) throw new Error("EVENT_REGISTRATION_CLOSED");
      text(command.memberId, "member_id");
      if (actor.id !== command.memberId || actor.role !== "member") throw new Error("SELF_REGISTRATION_ONLY");
      if (context.registrationAlreadyExists === true) throw new Error("ALREADY_REGISTERED");
      if (!Number.isInteger(context.confirmedRegistrationCount) || context.confirmedRegistrationCount < 0) throw new Error("REGISTRATION_COUNT_REQUIRED");
      if (context.confirmedRegistrationCount >= record.capacity) throw new Error("EVENT_FULL");
      next.registrationIntent = { memberId: command.memberId, requestedAt: now, status: "pending-capacity-reservation" }; break;
    case "close-registration":
      staff(actor);
      if (record.status !== "published") throw new Error("EVENT_REGISTRATION_CLOSE_NOT_ALLOWED");
      next.registrationClosedAt = now; break;
    default: throw new Error("UNKNOWN_CHAPTER_EVENT_COMMAND");
  }
  return next;
}
