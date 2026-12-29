import test from "node:test";
import assert from "node:assert/strict";
import { transitionMemberProfile, isProfileDiscoverable } from "./memberProfileLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const reviewer = { id: "reviewer-1", tenantId: "tenant-1", role: "profile-reviewer" };
const base = () => ({ id: "profile-1", tenantId: "tenant-1", memberId: "member-1", status: "draft", visibility: "private", version: 1 });
const step = (profile, type, command = {}, actor = member, extra = {}) => transitionMemberProfile(profile, { type, expectedVersion: profile.version ?? 0, ...command }, actor, { ...context, ...extra });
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


test("member profile lifecycle rejects inherited and accessor-backed inputs without invoking getters", () => {
  let calls = 0;
  const inherited = Object.assign(Object.create({ tenantId: "tenant-1" }), { id: "profile-1", memberId: "member-1", status: "draft", visibility: "private" });
  assert.throws(() => step(inherited, "save-draft", { changedFields: ["biography"] }), /INVALID_MEMBER_PROFILE_RECORD/);
  const hostile = Object.defineProperty({ id: "profile-1", tenantId: "tenant-1", memberId: "member-1", status: "draft", visibility: "private" }, "status", { enumerable: true, get() { calls += 1; return "draft"; } });
  assert.throws(() => step(hostile, "save-draft", { changedFields: ["biography"] }), /ACCESSOR_MEMBER_PROFILE_REJECTED/);
  assert.equal(calls, 0);
});

test("member profile lifecycle rejects non-canonical UTC timestamps and hostile commands", () => {
  for (const now of ["2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "December 20, 2026"]) {
    assert.throws(() => transitionMemberProfile(base(), { type: "save-draft", changedFields: ["biography"] }, member, { ...context, now }), /INVALID_NOW/);
  }
  let calls = 0;
  const command = Object.defineProperty({ type: "save-draft", changedFields: ["biography"] }, "type", { enumerable: true, get() { calls += 1; return "save-draft"; } });
  assert.throws(() => transitionMemberProfile(base(), command, member, context), /ACCESSOR_MEMBER_PROFILE_COMMAND_REJECTED/);
  assert.equal(calls, 0);
});


test("member profile transitions require explicit caller time", () => {
  assert.throws(
    () => transitionMemberProfile(base(), { type: "save-draft", changedFields: ["biography"] }, member, { auditEventId: "audit-1" }),
    /MEMBER_PROFILE_NOW_REQUIRED/,
  );
  const first = step(base(), "save-draft", { changedFields: ["biography"] });
  const second = transitionMemberProfile(base(), { type: "save-draft", changedFields: ["biography"], expectedVersion: 1 }, member, {
    now: new Date(context.now).toISOString(), auditEventId: "audit-1",
  });
  assert.deepEqual(first, second);
});

test("member profile snapshots every trust-boundary record before reading fields", () => {
  let calls = 0;
  const hostileActor = Object.defineProperty({ id: "member-1", tenantId: "tenant-1", role: "member" }, "tenantId", {
    enumerable: true, get() { calls += 1; return "tenant-1"; },
  });
  assert.throws(() => transitionMemberProfile(base(), { type: "save-draft", changedFields: ["biography"] }, hostileActor, context), /ACCESSOR_MEMBER_PROFILE_ACTOR_REJECTED/);
  const hostileContext = Object.defineProperty({ auditEventId: "audit-1" }, "now", {
    enumerable: true, get() { calls += 1; return context.now; },
  });
  assert.throws(() => transitionMemberProfile(base(), { type: "save-draft", changedFields: ["biography"] }, member, hostileContext), /ACCESSOR_MEMBER_PROFILE_CONTEXT_REJECTED/);
  assert.equal(calls, 0);
});


test("profile mutations require the observed version and reject stale writes", () => {
  const current = base();
  assert.throws(() => transitionMemberProfile(current, { type: "save-draft", changedFields: ["biography"] }, member, context), /EXPECTED_PROFILE_VERSION_REQUIRED/);
  assert.throws(() => transitionMemberProfile(current, { type: "save-draft", changedFields: ["biography"], expectedVersion: 2 }, member, context), /PROFILE_VERSION_CONFLICT/);
  const next = step(current, "save-draft", { changedFields: ["biography"] });
  assert.equal(next.version, 2);
  assert.equal(current.version, 1);
  const paused = step({ ...next, status: "published", visibility: "members" }, "pause", { reasonCode: "MEMBER_REQUEST" });
  assert.equal(paused.version, 3);
});
