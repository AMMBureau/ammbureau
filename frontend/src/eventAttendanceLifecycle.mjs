import { snapshotPlainDataRecord } from "./plainDataContract.mjs";
const STAFF = new Set(["chapter-admin", "chapter-organizer", "system"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function scope(event, actor) { text(actor?.tenantId, "actor_tenant_id"); text(actor?.chapterId, "actor_chapter_id"); if (actor.tenantId !== event.tenantId || actor.chapterId !== event.chapterId) throw new Error("EVENT_SCOPE_MISMATCH"); }
function staff(actor) { if (!STAFF.has(actor.role)) throw new Error("EVENT_STAFF_REQUIRED"); }

/**
 * Pure registration/attendance state machine. Capacity checks and waitlist
 * promotion must be serialized/transactional in the database; this helper
 * cannot reserve a seat or establish attendance by itself.
 */
export function createEventRegistration(event, command, actor, context = {}) {
  event = snapshotPlainDataRecord(event, "event");
  command = snapshotPlainDataRecord(command, "event_registration_command");
  actor = snapshotPlainDataRecord(actor, "event_registration_actor");
  context = snapshotPlainDataRecord(context, "event_registration_context");
  for (const key of ["id", "tenantId", "chapterId", "status", "startsAt", "endsAt"]) text(event[key], key);
  scope(event, actor); audit(context);
  if (event.status !== "published" || event.registrationClosedAt || context.registrationOpen !== true) throw new Error("EVENT_REGISTRATION_CLOSED");
  if (actor.role !== "member" || actor.id !== command?.memberId) throw new Error("SELF_REGISTRATION_ONLY");
  text(command.registrationId, "registration_id"); text(command.memberId, "member_id"); text(command.idempotencyKey, "idempotency_key");
  if (context.memberEligible !== true) throw new Error("MEMBER_NOT_ELIGIBLE");
  if (context.alreadyRegistered === true) throw new Error("DUPLICATE_EVENT_REGISTRATION");
  if (context.now === undefined) throw new TypeError("EVENT_ATTENDANCE_NOW_REQUIRED");
  const now = context.now;
  if (typeof now !== "string" || !Number.isFinite(Date.parse(now)) || new Date(Date.parse(now)).toISOString() !== now || !Number.isFinite(Date.parse(event.startsAt)) || !Number.isFinite(Date.parse(event.endsAt)) || Date.parse(event.startsAt) <= Date.parse(now) || Date.parse(event.endsAt) <= Date.parse(event.startsAt)) throw new Error("INVALID_EVENT_WINDOW");
  if (!Number.isInteger(event.capacity) || event.capacity < 1 || !Number.isInteger(context.confirmedCount) || context.confirmedCount < 0) throw new Error("INVALID_EVENT_CAPACITY");
  const status = context.confirmedCount < event.capacity ? "confirmed" : event.waitlistEnabled === true ? "waitlisted" : null;
  if (!status) throw new Error("EVENT_FULL");
  return { id: command.registrationId, tenantId: event.tenantId, chapterId: event.chapterId, eventId: event.id, memberId: actor.id, status, version: 0, registeredAt: now, updatedAt: now, idempotencyKey: command.idempotencyKey, lastAuditEventId: context.auditEventId };
}
export function transitionEventRegistration(event, registration, command, actor, context = {}) {
  event = snapshotPlainDataRecord(event, "event");
  registration = snapshotPlainDataRecord(registration, "event_registration");
  command = snapshotPlainDataRecord(command, "event_registration_command");
  actor = snapshotPlainDataRecord(actor, "event_registration_actor");
  context = snapshotPlainDataRecord(context, "event_registration_context");
  for (const key of ["id", "tenantId", "chapterId", "id", "status", "memberId", "eventId"]) text(registration[key], key);
  scope(event, actor); audit(context);
  if (registration.tenantId !== event.tenantId || registration.chapterId !== event.chapterId || registration.eventId !== event.id) throw new Error("REGISTRATION_EVENT_SCOPE_MISMATCH");
  if (context.now === undefined) throw new TypeError("EVENT_ATTENDANCE_NOW_REQUIRED");
  const now = context.now;
  if (typeof now !== "string" || !Number.isFinite(Date.parse(now)) || new Date(Date.parse(now)).toISOString() !== now) throw new TypeError("INVALID_NOW");
  const next = { ...registration, updatedAt: now, lastAuditEventId: context.auditEventId };
  switch(command?.type) {
    case "cancel":
      if (actor.id !== registration.memberId || !["confirmed", "waitlisted"].includes(registration.status)) throw new Error("REGISTRATION_CANCEL_NOT_ALLOWED");
      next.status = "cancelled"; next.cancelledAt = now; break;
    case "promote":
      staff(actor);
      if (registration.status !== "waitlisted" || context.confirmedCount >= event.capacity) throw new Error("WAITLIST_PROMOTION_NOT_ALLOWED");
      if (!Number.isInteger(context.confirmedCount) || context.confirmedCount < 0) throw new Error("INVALID_CONFIRMED_COUNT");
      next.status = "confirmed"; next.promotedAt = now; next.promotedBy = actor.id; break;
    case "check-in":
      staff(actor);
      if (registration.status !== "confirmed") throw new Error("EVENT_CHECK_IN_NOT_ALLOWED");
      if (Date.parse(now) < Date.parse(event.startsAt) || Date.parse(now) > Date.parse(event.endsAt)) throw new Error("OUTSIDE_EVENT_WINDOW");
      next.status = "attended"; next.checkedInAt = now; next.checkedInBy = actor.id; break;
    case "mark-no-show":
      staff(actor);
      if (registration.status !== "confirmed" || Date.parse(now) <= Date.parse(event.endsAt)) throw new Error("NO_SHOW_NOT_YET_ALLOWED");
      next.status = "no_show"; next.markedNoShowAt = now; next.markedNoShowBy = actor.id; break;
    default: throw new Error("UNKNOWN_REGISTRATION_COMMAND");
  }
  const currentVersion = registration.version ?? 0;
  if (!Number.isSafeInteger(currentVersion) || currentVersion < 0) throw new Error("INVALID_EVENT_REGISTRATION_VERSION");
  if (!Number.isSafeInteger(command.expectedVersion) || command.expectedVersion < 0) throw new Error("EXPECTED_EVENT_REGISTRATION_VERSION_REQUIRED");
  if (command.expectedVersion !== currentVersion) throw new Error("EVENT_REGISTRATION_VERSION_CONFLICT");
  next.version = currentVersion + 1;
  return next;
}
