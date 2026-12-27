import { snapshotPlainDataRecord } from "./plainDataContract.mjs";
const STAFF = new Set(["chapter-admin", "directory-reviewer", "system"]);
const REVIEWERS = new Set(["chapter-admin", "directory-reviewer"]);
const CATEGORIES = new Set(["marriage-support", "counselling", "legal-information", "education", "community", "venue", "photography", "transport", "other"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function now(context) { if (context.now === undefined) throw new TypeError("CHAPTER_DIRECTORY_NOW_REQUIRED"); const value = context.now; if (typeof value !== "string" || !Number.isFinite(Date.parse(value)) || new Date(Date.parse(value)).toISOString() !== value) throw new TypeError("INVALID_NOW"); return value; }
function scope(record, actor) {
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id"); text(actor?.chapterId, "actor_chapter_id");
  if (actor.tenantId !== record.tenantId || actor.chapterId !== record.chapterId) throw new Error("CHAPTER_SCOPE_MISMATCH");
}
function owner(record, actor) { scope(record, actor); if (actor.id !== record.ownerId || actor.role !== "member") throw new Error("SERVICE_OWNER_REQUIRED"); }
function reviewer(record, actor) {
  scope(record, actor);
  if (!REVIEWERS.has(actor.role) || actor.id === record.ownerId) throw new Error("INDEPENDENT_DIRECTORY_REVIEWER_REQUIRED");
}

/**
 * Chapter service directory listing contract. Public text/media/contact details
 * must live in validated storage; this state machine stores opaque references.
 * Publication requires independent review and safety checks. The API must
 * enforce tenant/chapter scope and transactional audit/persistence.
 */
export function createServiceListing(command, actor, context = {}) {
  command = snapshotPlainDataRecord(command, "service_listing_command");
  actor = snapshotPlainDataRecord(actor, "service_listing_actor");
  context = snapshotPlainDataRecord(context, "service_listing_context");
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id"); text(actor?.chapterId, "actor_chapter_id");
  if (actor.role !== "member" || context.memberStatus !== "active") throw new Error("ACTIVE_MEMBER_REQUIRED");
  if (context.serviceDirectoryEnabled !== true || context.memberConsentActive !== true) throw new Error("SERVICE_DIRECTORY_CONSENT_REQUIRED");
  text(command?.listingId, "listing_id"); text(command?.title, "title"); text(command?.contentRef, "content_ref"); text(command?.contactRef, "contact_ref");
  if (!CATEGORIES.has(command.category)) throw new Error("SERVICE_CATEGORY_NOT_ALLOWED");
  if (context.listingAlreadyExists === true) throw new Error("SERVICE_LISTING_EXISTS");
  audit(context);
  const createdAt = now(context);
  const expiresAt = command.expiresAt;
  if (!Number.isFinite(Date.parse(expiresAt)) || Date.parse(expiresAt) <= Date.parse(createdAt)) throw new Error("INVALID_LISTING_EXPIRY");
  return { id: command.listingId, tenantId: actor.tenantId, chapterId: actor.chapterId, ownerId: actor.id,
    category: command.category, title: command.title.trim().slice(0, 100),
    contentRef: command.contentRef, contactRef: command.contactRef,
    status: "draft", visibility: "private", version: 1, expiresAt,
    createdAt, updatedAt: createdAt, lastAuditEventId: context.auditEventId };
}
export function transitionServiceListing(record, command, actor, context = {}) {
  record = snapshotPlainDataRecord(record, "service_listing");
  command = snapshotPlainDataRecord(command, "service_listing_command");
  actor = snapshotPlainDataRecord(actor, "service_listing_actor");
  context = snapshotPlainDataRecord(context, "service_listing_context");
  for (const key of ["id", "tenantId", "chapterId", "ownerId", "category", "status", "expiresAt"]) text(record[key], key);
  scope(record, actor); audit(context);
  const timestamp = now(context);
  const expiryAt = Date.parse(record.expiresAt);
  if (!Number.isFinite(expiryAt)) throw new Error("INVALID_SERVICE_EXPIRY");
  if (!CATEGORIES.has(record.category)) throw new Error("SERVICE_CATEGORY_NOT_ALLOWED");
  const next = { ...record, updatedAt: timestamp, lastAuditEventId: context.auditEventId };
  switch(command?.type) {
    case "update":
      owner(record, actor);
      if (!["draft", "changes_requested"].includes(record.status)) throw new Error("SERVICE_LISTING_NOT_EDITABLE");
      text(command.title, "title"); text(command.contentRef, "content_ref"); text(command.contactRef, "contact_ref");
      if (!CATEGORIES.has(command.category)) throw new Error("SERVICE_CATEGORY_NOT_ALLOWED");
      next.title = command.title.trim().slice(0, 100); next.contentRef = command.contentRef; next.contactRef = command.contactRef; next.category = command.category; next.version = (record.version ?? 0) + 1; next.status = "draft"; break;
    case "submit":
      owner(record, actor);
      if (!["draft", "changes_requested"].includes(record.status)) throw new Error("SERVICE_LISTING_NOT_SUBMITTABLE");
      if (context.memberConsentActive !== true || context.contentScanPassed !== true || context.requiredFieldsValid !== true) throw new Error("SERVICE_SUBMISSION_GATES_FAILED");
      if (expiryAt <= Date.parse(timestamp)) throw new Error("SERVICE_LISTING_EXPIRED");
      next.status = "submitted"; next.submittedAt = timestamp; break;
    case "approve":
      reviewer(record, actor);
      if (record.status !== "submitted") throw new Error("SERVICE_LISTING_NOT_REVIEWABLE");
      if (context.ownerVerified !== true || context.contentModerationPassed !== true || context.contactReferenceValidated !== true) throw new Error("SERVICE_PUBLICATION_GATES_FAILED");
      if (expiryAt <= Date.parse(timestamp)) throw new Error("SERVICE_LISTING_EXPIRED");
      next.status = "published"; next.visibility = "public"; next.publishedAt = timestamp; next.reviewedBy = actor.id; break;
    case "request-changes":
      reviewer(record, actor);
      if (record.status !== "submitted") throw new Error("SERVICE_LISTING_NOT_REVIEWABLE");
      text(command.reasonCode, "reason_code");
      next.status = "changes_requested"; next.changeRequest = { reasonCode: command.reasonCode, reviewerId: actor.id, at: timestamp }; break;
    case "suspend":
      if (!STAFF.has(actor.role)) throw new Error("SERVICE_DIRECTORY_STAFF_REQUIRED");
      if (record.status !== "published") throw new Error("SERVICE_LISTING_NOT_PUBLISHED");
      text(command.reasonCode, "reason_code");
      next.status = "suspended"; next.visibility = "private"; next.suspension = { reasonCode: command.reasonCode, actorId: actor.id, at: timestamp }; break;
    case "reinstate":
      if (!STAFF.has(actor.role)) throw new Error("SERVICE_DIRECTORY_STAFF_REQUIRED");
      if (record.status !== "suspended" || context.safetyClearanceVerified !== true || context.ownerStillEligible !== true) throw new Error("SERVICE_REINSTATEMENT_GATES_FAILED");
      if (Date.parse(record.expiresAt) <= Date.parse(timestamp)) throw new Error("SERVICE_LISTING_EXPIRED");
      next.status = "published"; next.visibility = "public"; next.reinstatedAt = timestamp; next.reinstatedBy = actor.id; break;
    case "withdraw":
      owner(record, actor);
      if (!["draft", "submitted", "changes_requested", "published", "suspended"].includes(record.status)) throw new Error("SERVICE_WITHDRAW_NOT_ALLOWED");
      next.status = "withdrawn"; next.visibility = "private"; next.withdrawnAt = timestamp; break;
    case "expire":
      if (actor.role !== "system" || expiryAt > Date.parse(timestamp) || !["draft", "submitted", "changes_requested", "published", "suspended"].includes(record.status)) throw new Error("SERVICE_EXPIRY_NOT_ALLOWED");
      next.status = "expired"; next.visibility = "private"; next.expiredAt = timestamp; break;
    default: throw new Error("UNKNOWN_SERVICE_LISTING_COMMAND");
  }
  return next;
}
export function isServiceListingPublic(record, context = {}) {
  try {
    record = snapshotPlainDataRecord(record, "service_listing");
    context = snapshotPlainDataRecord(context, "service_listing_context");
    if (context.now === undefined || typeof context.now !== "string") return false;
    const parsedNow = Date.parse(context.now);
    if (!Number.isFinite(parsedNow) || new Date(parsedNow).toISOString() !== context.now) return false;
    const expiryAt = Date.parse(record.expiresAt);
    return record.status === "published" && record.visibility === "public" && Number.isFinite(expiryAt) && expiryAt > parsedNow;
  } catch { return false; }
}
