import test from "node:test";
import assert from "node:assert/strict";
import { createServiceListing, transitionServiceListing, isServiceListingPublic } from "./chapterServiceDirectoryLifecycle.mjs";
const ctx = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1", memberStatus: "active", serviceDirectoryEnabled: true, memberConsentActive: true, listingAlreadyExists: false };
const owner = { id: "member-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "member" };
const reviewer = { id: "reviewer-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "directory-reviewer" };
const admin = { id: "admin-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "chapter-admin" };
const system = { id: "system-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "system" };
const create = (extra = {}) => createServiceListing({ listingId: "listing-1", title: "Community marriage support", category: "marriage-support", contentRef: "content:1", contactRef: "contact:1", expiresAt: "2027-01-20T12:00:00.000Z" }, owner, { ...ctx, ...extra });
const step = (record, type, actor, fields = {}, extra = {}) => transitionServiceListing(record, { type, ...fields }, actor, { ...ctx, ...extra });
test("service listing requires active member, directory consent and valid references", () => {
  assert.equal(create().status, "draft");
  assert.throws(() => create({ serviceDirectoryEnabled: false }), /SERVICE_DIRECTORY_CONSENT_REQUIRED/);
  assert.throws(() => create({ memberConsentActive: false }), /SERVICE_DIRECTORY_CONSENT_REQUIRED/);
  assert.throws(() => create({ listingAlreadyExists: true }), /SERVICE_LISTING_EXISTS/);
});
test("publication requires independent review, verified owner and clean content", () => {
  const submitted = step(create(), "submit", owner, {}, { contentScanPassed: true, requiredFieldsValid: true });
  assert.throws(() => step(submitted, "approve", owner, {}, { ownerVerified: true, contentModerationPassed: true, contactReferenceValidated: true }), /INDEPENDENT_DIRECTORY_REVIEWER_REQUIRED/);
  assert.throws(() => step(submitted, "approve", reviewer, {}, { ownerVerified: false, contentModerationPassed: true, contactReferenceValidated: true }), /PUBLICATION_GATES_FAILED/);
  const published = step(submitted, "approve", reviewer, {}, { ownerVerified: true, contentModerationPassed: true, contactReferenceValidated: true });
  assert.equal(published.status, "published");
  assert.equal(published.visibility, "public");
  assert.equal(isServiceListingPublic(published, { now: "2026-12-20T12:00:00.000Z" }), true);
  assert.equal(isServiceListingPublic(published, { now: "2027-01-21T12:00:00.000Z" }), false);
  assert.throws(() => step({ ...submitted, expiresAt: "not-a-date" }, "approve", reviewer, {}, { ownerVerified: true, contentModerationPassed: true, contactReferenceValidated: true }), /INVALID_SERVICE_EXPIRY/);
});
test("changes, suspension, reinstatement, withdrawal and expiry are controlled", () => {
  const submitted = step(create(), "submit", owner, {}, { contentScanPassed: true, requiredFieldsValid: true });
  const changes = step(submitted, "request-changes", reviewer, { reasonCode: "MISSING_DOCUMENT" });
  assert.equal(changes.status, "changes_requested");
  const revised = step(changes, "update", owner, { title: "Updated service", category: "education", contentRef: "content:2", contactRef: "contact:2" });
  assert.equal(revised.version, 2);
  const submittedAgain = step(revised, "submit", owner, {}, { contentScanPassed: true, requiredFieldsValid: true });
  const published = step(submittedAgain, "approve", reviewer, {}, { ownerVerified: true, contentModerationPassed: true, contactReferenceValidated: true });
  const suspended = step(published, "suspend", admin, { reasonCode: "SAFETY_REVIEW" });
  assert.equal(suspended.visibility, "private");
  const reinstated = step(suspended, "reinstate", admin, {}, { safetyClearanceVerified: true, ownerStillEligible: true });
  assert.equal(reinstated.status, "published");
  assert.equal(step(reinstated, "withdraw", owner).status, "withdrawn");
  assert.equal(step(published, "expire", system, {}, { now: "2027-01-21T12:00:00.000Z" }).status, "expired");
});
test("expired unpublished listings cannot be submitted and can be expired by the system", () => {
  const expiredDraft = { ...create(), expiresAt: "2026-12-19T12:00:00.000Z" };
  assert.throws(() => step(expiredDraft, "submit", owner, {}, { contentScanPassed: true, requiredFieldsValid: true }), /SERVICE_LISTING_EXPIRED/);
  const expired = step(expiredDraft, "expire", system);
  assert.equal(expired.status, "expired");
  assert.equal(expired.visibility, "private");
  const expiredSubmitted = { ...step(create(), "submit", owner, {}, { contentScanPassed: true, requiredFieldsValid: true }), expiresAt: "2026-12-19T12:00:00.000Z" };
  assert.equal(step(expiredSubmitted, "expire", system).status, "expired");
});

test("every transition requires an identified actor", () => {
  const listing = create();
  assert.throws(() => transitionServiceListing(listing, { type: "suspend", reasonCode: "SAFETY" }, { tenantId: "tenant-1", chapterId: "chapter-1", role: "chapter-admin" }, ctx), /INVALID_ACTOR_ID/);
});

test("tenant/chapter scope, consent and audit are mandatory", () => {
  const listing = create();
  assert.throws(() => transitionServiceListing(listing, { type: "submit" }, { ...owner, chapterId: "chapter-2" }, { ...ctx, contentScanPassed: true, requiredFieldsValid: true }), /CHAPTER_SCOPE_MISMATCH/);
  assert.throws(() => transitionServiceListing(listing, { type: "submit" }, owner, { now: ctx.now, memberConsentActive: true, contentScanPassed: true, requiredFieldsValid: true }), /INVALID_AUDIT_EVENT_ID/);
});


test("chapter service directory requires explicit canonical time and snapshots caller inputs", () => {
  const command = { listingId: "listing-no-clock", title: "Community service", category: "community", contentRef: "content:1", contactRef: "contact:1", expiresAt: "2027-01-20T12:00:00.000Z" };
  assert.throws(() => createServiceListing(command, owner, { auditEventId: "audit-1", memberStatus: "active", serviceDirectoryEnabled: true, memberConsentActive: true, listingAlreadyExists: false }), /CHAPTER_DIRECTORY_NOW_REQUIRED/);
  assert.equal(isServiceListingPublic({ status: "published", visibility: "public", expiresAt: "2027-01-20T12:00:00.000Z" }), false);
  let calls = 0;
  const hostileContext = Object.defineProperty({ auditEventId: "audit-1", memberStatus: "active", serviceDirectoryEnabled: true, memberConsentActive: true, listingAlreadyExists: false }, "now", { enumerable: true, get() { calls += 1; return ctx.now; } });
  assert.throws(() => createServiceListing(command, owner, hostileContext), /ACCESSOR_SERVICE_LISTING_CONTEXT_REJECTED/);
  assert.equal(calls, 0);
});
