import test from "node:test";
import assert from "node:assert/strict";
import { createChapterMembership, transitionChapterMembership } from "./chapterMembershipLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const admin = { id: "admin-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "chapter-admin" };
const member = { id: "member-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "member" };
const chapter = { tenantId: "tenant-1", chapterId: "chapter-1" };
const create = () => createChapterMembership(chapter, { membershipId: "membership-1", memberId: "member-1" }, admin, { ...context, memberTenantId: "tenant-1", memberEligible: true, existingMembership: false });
const step = (record, type, actor, fields = {}, extra = {}) => transitionChapterMembership(record, { type, ...fields }, actor, { ...context, ...extra });
test("invitation requires eligible same-tenant member and explicit consent to activate", () => {
  const invited = create();
  assert.equal(invited.status, "invited");
  assert.throws(() => step(invited, "accept", member), /MEMBERSHIP_CONSENT_REQUIRED/);
  assert.equal(step(invited, "accept", member, {}, { explicitConsent: true }).status, "active");
});
test("chapter membership supports suspend, reinstate, leave and revoke", () => {
  const active = step(create(), "accept", member, {}, { explicitConsent: true });
  const suspended = step(active, "suspend", admin, { reasonCode: "POLICY_REVIEW" });
  assert.equal(step(suspended, "reinstate", admin).status, "active");
  assert.equal(step(active, "leave", member).status, "left");
  assert.equal(step(active, "revoke", admin, { reasonCode: "CHAPTER_CLOSED" }).status, "revoked");
});
test("tenant/chapter scope and membership uniqueness fail closed", () => {
  assert.throws(() => createChapterMembership(chapter, { membershipId: "m", memberId: "member-1" }, { ...admin, tenantId: "tenant-2" }, { ...context, memberTenantId: "tenant-1", memberEligible: true }), /CHAPTER_SCOPE_MISMATCH/);
  assert.throws(() => createChapterMembership(chapter, { membershipId: "m", memberId: "member-1" }, admin, { ...context, memberTenantId: "tenant-2", memberEligible: true }), /MEMBER_NOT_ELIGIBLE/);
  assert.throws(() => createChapterMembership(chapter, { membershipId: "m", memberId: "member-1" }, admin, { ...context, memberTenantId: "tenant-1", memberEligible: true, existingMembership: true }), /MEMBERSHIP_EXISTS/);
});
test("only invited member can accept or decline; audit is mandatory", () => {
  const invited = create();
  assert.throws(() => step(invited, "accept", admin, {}, { explicitConsent: true }), /CHAPTER_INVITEE_REQUIRED/);
  assert.throws(() => transitionChapterMembership(invited, { type: "decline" }, member, { now: context.now }), /INVALID_AUDIT_EVENT_ID/);
});
