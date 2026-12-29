import { snapshotPlainDataRecord } from "./plainDataContract.mjs";

const REVIEWERS = new Set(["profile-reviewer", "profile-admin"]);
const VISIBILITY = new Set(["private", "members", "same_chapter", "introduced_only"]);
const EDITABLE_FIELDS = new Set(["displayName", "biography", "languages", "country", "region", "maritalStatus", "education", "occupation", "marriagePreferences", "photoReferences"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function state(record, allowed) { if (!allowed.includes(record.status)) throw new Error("INVALID_PROFILE_TRANSITION"); }
function member(record, actor) {
  text(record.memberId, "member_id"); text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id");
  if (actor.tenantId !== record.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  if (actor.id !== record.memberId) throw new Error("PROFILE_SUBJECT_REQUIRED");
}

/**
 * Profile state and visibility contract. This stores only changed field names,
 * not profile content. Authentication, field-level validation, secure media,
 * age/identity checks, consent persistence, tenant authorization and atomic
 * audit are enforced by trusted server services.
 */
export function transitionMemberProfile(profile, command, actor, context = {}) {
  profile = snapshotPlainDataRecord(profile, "member_profile");
  command = snapshotPlainDataRecord(command, "member_profile_command");
  actor = snapshotPlainDataRecord(actor, "member_profile_actor");
  context = snapshotPlainDataRecord(context, "member_profile_context");
  for (const key of ["id", "tenantId", "memberId", "status", "visibility"]) text(profile[key], key);
  if (!VISIBILITY.has(profile.visibility)) throw new Error("INVALID_PROFILE_VISIBILITY");
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id");
  if (actor.tenantId !== profile.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  audit(context);
  if (context.now === undefined) throw new TypeError("MEMBER_PROFILE_NOW_REQUIRED");
  const now = context.now;
  const parsedNow = Date.parse(now);
  if (!Number.isFinite(parsedNow) || new Date(parsedNow).toISOString() !== now) throw new TypeError("INVALID_NOW");
  const next = { ...profile, updatedAt: now, lastAuditEventId: context.auditEventId };
  switch (command?.type) {
    case "save-draft": {
      member(profile, actor); state(profile, ["draft", "changes_requested", "approved", "published", "paused"]);
      if (!Array.isArray(command.changedFields) || command.changedFields.length === 0 || command.changedFields.some((field) => !EDITABLE_FIELDS.has(field))) throw new Error("PROFILE_FIELD_NOT_ALLOWED");
      next.status = profile.status === "published" ? "changes_requested" : "draft";
      next.changedFields = [...new Set(command.changedFields)];
      break;
    }
    case "submit-review":
      member(profile, actor); state(profile, ["draft", "changes_requested"]);
      if (context.requiredFieldsComplete !== true) throw new Error("PROFILE_INCOMPLETE");
      if (context.ageAndIdentityVerified !== true) throw new Error("IDENTITY_VERIFICATION_REQUIRED");
      if (context.memberConsentActive !== true) throw new Error("PROFILE_CONSENT_REQUIRED");
      next.status = "under_review"; next.submittedAt = now; next.submittedVersion = profile.version ?? 1; break;
    case "approve":
      if (!REVIEWERS.has(actor.role)) throw new Error("PROFILE_REVIEWER_REQUIRED");
      state(profile, ["under_review"]);
      if (actor.id === profile.memberId) throw new Error("SELF_REVIEW_NOT_ALLOWED");
      text(command.evidenceRef, "review_evidence_ref");
      next.status = "approved"; next.review = { outcome: "approved", reviewerId: actor.id, evidenceRef: command.evidenceRef, at: now }; break;
    case "request-changes":
      if (!REVIEWERS.has(actor.role)) throw new Error("PROFILE_REVIEWER_REQUIRED");
      state(profile, ["under_review"]);
      if (actor.id === profile.memberId) throw new Error("SELF_REVIEW_NOT_ALLOWED");
      text(command.reasonCode, "reason_code");
      next.status = "changes_requested"; next.review = { outcome: "changes_requested", reviewerId: actor.id, reasonCode: command.reasonCode, at: now }; break;
    case "publish":
      member(profile, actor); state(profile, ["approved", "paused"]);
      if (context.memberConsentActive !== true) throw new Error("PROFILE_CONSENT_REQUIRED");
      if (context.safetyHold === true) throw new Error("PROFILE_SAFETY_HOLD");
      if (context.ageAndIdentityVerified !== true) throw new Error("IDENTITY_VERIFICATION_REQUIRED");
      next.status = "published"; next.publishedAt = now; break;
    case "set-visibility":
      member(profile, actor); state(profile, ["approved", "published", "paused"]);
      if (context.memberConsentActive !== true) throw new Error("PROFILE_CONSENT_REQUIRED");
      if (!VISIBILITY.has(command.visibility)) throw new Error("INVALID_PROFILE_VISIBILITY");
      if (command.visibility !== "private" && profile.status !== "published" && profile.status !== "approved") throw new Error("PROFILE_NOT_PUBLISHABLE");
      next.visibility = command.visibility; next.visibilityUpdatedAt = now; break;
    case "pause":
      member(profile, actor); state(profile, ["published"]);
      text(command.reasonCode, "reason_code");
      next.status = "paused"; next.pauseReasonCode = command.reasonCode; next.pausedAt = now; break;
    case "resume":
      member(profile, actor); state(profile, ["paused"]);
      if (context.memberConsentActive !== true || context.safetyHold === true || context.ageAndIdentityVerified !== true) throw new Error("PROFILE_RESUME_GUARD_FAILED");
      next.status = "published"; next.resumedAt = now; break;
    case "hide":
      if (!["platform-admin", "safety-admin"].includes(actor.role)) throw new Error("PROFILE_SAFETY_STAFF_REQUIRED");
      state(profile, ["published", "approved", "paused"]);
      text(command.reasonCode, "reason_code");
      next.status = "paused"; next.visibility = "private"; next.pauseReasonCode = command.reasonCode; next.hiddenAt = now; next.hiddenBy = actor.id; break;
    case "archive":
      member(profile, actor); state(profile, ["draft", "changes_requested", "approved", "published", "paused"]);
      next.status = "archived"; next.visibility = "private"; next.archivedAt = now; break;
    default: throw new Error("UNKNOWN_PROFILE_COMMAND");
  }
  const currentVersion = profile.version ?? 0;
  if (!Number.isSafeInteger(currentVersion) || currentVersion < 0) throw new Error("INVALID_PROFILE_VERSION");
  if (!Number.isSafeInteger(command.expectedVersion) || command.expectedVersion < 0) throw new Error("EXPECTED_PROFILE_VERSION_REQUIRED");
  if (command.expectedVersion !== currentVersion) throw new Error("PROFILE_VERSION_CONFLICT");
  next.version = currentVersion + 1;
  return next;
}
export function isProfileDiscoverable(profile) {
  return profile?.status === "published" && profile.visibility !== "private";
}
