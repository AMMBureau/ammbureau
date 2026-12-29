import { snapshotPlainDataRecord } from "./plainDataContract.mjs";

const STAFF = new Set(["chapter-admin", "chapter-organizer"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function scope(chapter, actor) {
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id"); text(actor?.chapterId, "actor_chapter_id");
  if (actor.tenantId !== chapter.tenantId || actor.chapterId !== chapter.chapterId) throw new Error("CHAPTER_SCOPE_MISMATCH");
}
function staff(actor) { if (!STAFF.has(actor.role)) throw new Error("CHAPTER_STAFF_REQUIRED"); }

/** Pure chapter membership transitions; authorization, invitations and writes remain server-side. */
export function createChapterMembership(chapter, command, actor, context = {}) {
  chapter = snapshotPlainDataRecord(chapter, "chapter");
  command = snapshotPlainDataRecord(command, "chapter_membership_command");
  actor = snapshotPlainDataRecord(actor, "chapter_actor");
  context = snapshotPlainDataRecord(context, "chapter_context");
  for (const key of ["tenantId", "chapterId"]) text(chapter[key], key);
  scope(chapter, actor); staff(actor); audit(context);
  text(command?.membershipId, "membership_id"); text(command?.memberId, "member_id");
  if (command.memberId === actor.id) throw new Error("STAFF_SELF_INVITATION_NOT_ALLOWED");
  if (context.memberTenantId !== chapter.tenantId || context.memberEligible !== true) throw new Error("MEMBER_NOT_ELIGIBLE_FOR_CHAPTER");
  if (context.existingMembership === true) throw new Error("CHAPTER_MEMBERSHIP_EXISTS");
  const now = context.now;
  if (typeof now !== "string") throw new TypeError("INVALID_NOW");
  const parsedNow = Date.parse(now);
  if (!Number.isFinite(parsedNow) || new Date(parsedNow).toISOString() !== now) throw new TypeError("INVALID_NOW");
  return { id: command.membershipId, tenantId: chapter.tenantId, chapterId: chapter.chapterId, memberId: command.memberId, role: "member", status: "invited", version: 0, invitedBy: actor.id, invitedAt: now, updatedAt: now, lastAuditEventId: context.auditEventId };
}
export function transitionChapterMembership(record, command, actor, context = {}) {
  record = snapshotPlainDataRecord(record, "chapter_membership");
  command = snapshotPlainDataRecord(command, "chapter_membership_command");
  actor = snapshotPlainDataRecord(actor, "chapter_actor");
  context = snapshotPlainDataRecord(context, "chapter_context");
  for (const key of ["id", "tenantId", "chapterId", "memberId", "status"]) text(record[key], key);
  scope(record, actor); audit(context);
  const now = context.now;
  if (typeof now !== "string") throw new TypeError("INVALID_NOW");
  const parsedNow = Date.parse(now);
  if (!Number.isFinite(parsedNow) || new Date(parsedNow).toISOString() !== now) throw new TypeError("INVALID_NOW");
  const next = { ...record, updatedAt: now, lastAuditEventId: context.auditEventId };
  switch(command.type) {
    case "accept":
      if (record.status !== "invited" || actor.id !== record.memberId) throw new Error("CHAPTER_INVITEE_REQUIRED");
      if (context.explicitConsent !== true) throw new Error("CHAPTER_MEMBERSHIP_CONSENT_REQUIRED");
      next.status = "active"; next.acceptedAt = now; break;
    case "decline":
      if (record.status !== "invited" || actor.id !== record.memberId) throw new Error("CHAPTER_INVITEE_REQUIRED");
      next.status = "declined"; next.declinedAt = now; break;
    case "suspend":
      staff(actor); if (record.status !== "active") throw new Error("CHAPTER_MEMBERSHIP_NOT_ACTIVE");
      text(command.reasonCode, "reason_code"); next.status = "suspended"; next.suspension = { reasonCode: command.reasonCode, actorId: actor.id, at: now }; break;
    case "reinstate":
      staff(actor); if (record.status !== "suspended") throw new Error("CHAPTER_MEMBERSHIP_NOT_SUSPENDED");
      next.status = "active"; next.reinstatedAt = now; next.reinstatedBy = actor.id; break;
    case "leave":
      if (actor.id !== record.memberId || record.status !== "active") throw new Error("CHAPTER_MEMBER_LEAVE_NOT_ALLOWED");
      next.status = "left"; next.leftAt = now; break;
    case "revoke":
      staff(actor); if (!["invited", "active", "suspended"].includes(record.status)) throw new Error("CHAPTER_MEMBERSHIP_REVOKE_NOT_ALLOWED");
      text(command.reasonCode, "reason_code"); next.status = "revoked"; next.revocation = { reasonCode: command.reasonCode, actorId: actor.id, at: now }; break;
    default: throw new Error("UNKNOWN_CHAPTER_MEMBERSHIP_COMMAND");
  }
  const currentVersion = record.version ?? 0;
  if (!Number.isSafeInteger(currentVersion) || currentVersion < 0) throw new Error("INVALID_CHAPTER_MEMBERSHIP_VERSION");
  if (!Number.isSafeInteger(command.expectedVersion) || command.expectedVersion < 0) throw new Error("EXPECTED_CHAPTER_MEMBERSHIP_VERSION_REQUIRED");
  if (command.expectedVersion !== currentVersion) throw new Error("CHAPTER_MEMBERSHIP_VERSION_CONFLICT");
  next.version = currentVersion + 1;
  return next;
}
