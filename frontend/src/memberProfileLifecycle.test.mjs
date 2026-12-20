import test from "node:test";
import assert from "node:assert/strict";
import { transitionMemberProfile, isProfileDiscoverable } from "./memberProfileLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const reviewer = { id: "reviewer-1", tenantId: "tenant-1", role: "profile-reviewer" };
const base = () => ({ id: "profile-1", tenantId: "tenant-1", memberId: "member-1", status: "draft", visibility: "private", version: 1 });
const step = (profile, type, command = {}, actor = member, extra = {}) => transitionMemberProfile(profile, { type, ...command }, actor, { ...context, ...extra });
test("profile edit, review, publication and visibility require consent and verification", () => {
  const saved = step(base(), "save-draft", { changedFields: ["biography", "languages"] });
  const submitted = step(saved, "submit-review", {}, member, { requiredFieldsComplete: true, ageAndIdentityVerified: true, memberConsentActive: true });
  const approved = step(submitted, "approve", { evidenceRef: "review-1" }, reviewer);
  const published = step(approved, "publish", {}, member, { memberConsentActive: true, ageAndIdentityVerified: true });
  const visible = step(published, "set-visibility", { visibility: "members" }, member, { memberConsentActive: true });
  assert.equal(visible.status, "published");
  assert.equal(isProfileDiscoverable(visible), true);
  assert.equal(visible.lastAuditEventId, "audit-1");
});
test("profile workflow rejects unsafe fields, incomplete profiles and self-review", () => {
  assert.throws(() => step(base(), "save-draft", { changedFields: ["passwordHash"] }), /PROFILE_FIELD_NOT_ALLOWED/);
  assert.throws(() => step(base(), "submit-review", {}, member, { requiredFieldsComplete: false, ageAndIdentityVerified: true, memberConsentActive: true }), /PROFILE_INCOMPLETE/);
  const submitted = step(base(), "submit-review", {}, member, { requiredFieldsComplete: true, ageAndIdentityVerified: true, memberConsentActive: true });
  assert.throws(() => step(submitted, "approve", { evidenceRef: "e" }, { id: "member-1", tenantId: "tenant-1", role: "profile-reviewer" }), /SELF_REVIEW_NOT_ALLOWED/);
});
test("profile publication fails closed on consent, safety hold and tenant scope", () => {
  const approved = { ...base(), status: "approved" };
  assert.throws(() => step(approved, "publish", {}, member, { memberConsentActive: false, ageAndIdentityVerified: true }), /PROFILE_CONSENT_REQUIRED/);
  assert.throws(() => step(approved, "publish", {}, member, { memberConsentActive: true, ageAndIdentityVerified: true, safetyHold: true }), /PROFILE_SAFETY_HOLD/);
  assert.throws(() => step(base(), "save-draft", { changedFields: ["biography"] }, { ...member, tenantId: "tenant-2" }), /TENANT_SCOPE_MISMATCH/);
});
test("member pause/resume and staff hide preserve private visibility", () => {
  const published = { ...base(), status: "published", visibility: "members" };
  const paused = step(published, "pause", { reasonCode: "MEMBER_REQUEST" });
  assert.equal(isProfileDiscoverable(paused), false);
  assert.equal(step(paused, "resume", {}, member, { memberConsentActive: true, safetyHold: false, ageAndIdentityVerified: true }).status, "published");
  const hidden = step(published, "hide", { reasonCode: "SAFETY_REVIEW" }, { id: "safety-1", tenantId: "tenant-1", role: "safety-admin" });
  assert.equal(hidden.visibility, "private");
});
