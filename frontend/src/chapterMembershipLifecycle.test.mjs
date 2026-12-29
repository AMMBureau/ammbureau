import test from "node:test";
import assert from "node:assert/strict";
import { createChapterMembership, transitionChapterMembership } from "./chapterMembershipLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const admin = { id: "admin-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "chapter-admin" };
const member = { id: "member-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "member" };
const chapter = { tenantId: "tenant-1", chapterId: "chapter-1" };
const create = () => createChapterMembership(chapter, { membershipId: "membership-1", memberId: "member-1" }, admin, { ...context, memberTenantId: "tenant-1", memberEligible: true, existingMembership: false });
const step = (record, type, actor, fields = {}, extra = {}) => transitionChapterMembership(record, { expectedVersion: record.version ?? 0, type, ...fields }, actor, { ...context, ...extra });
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


test("chapter membership lifecycle rejects inherited and accessor-backed inputs without invoking getters", () => {
  let calls = 0;
  const inheritedChapter = Object.assign(Object.create({ tenantId: "tenant-1" }), { chapterId: "chapter-1" });
  assert.throws(() => createChapterMembership(inheritedChapter, { membershipId: "m", memberId: "member-1" }, admin, { ...context, memberTenantId: "tenant-1", memberEligible: true }), /INVALID_CHAPTER_RECORD/);
  const hostileCommand = Object.defineProperty({ membershipId: "m", memberId: "member-1" }, "membershipId", { enumerable: true, get() { calls += 1; return "m"; } });
  assert.throws(() => createChapterMembership(chapter, hostileCommand, admin, { ...context, memberTenantId: "tenant-1", memberEligible: true }), /ACCESSOR_CHAPTER_MEMBERSHIP_COMMAND_REJECTED/);
  const hostileActor = Object.defineProperty({ id: "admin-1", tenantId: "tenant-1", chapterId: "chapter-1" }, "role", { enumerable: true, get() { calls += 1; return "chapter-admin"; } });
  assert.throws(() => createChapterMembership(chapter, { membershipId: "m", memberId: "member-1" }, hostileActor, { ...context, memberTenantId: "tenant-1", memberEligible: true }), /ACCESSOR_CHAPTER_ACTOR_REJECTED/);
  assert.equal(calls, 0);
});

test("chapter membership transitions reject hostile records and non-canonical timestamps", () => {
  const invited = create();
  const hostileRecord = Object.assign(Object.create({ status: "invited" }), { id: invited.id, tenantId: invited.tenantId, chapterId: invited.chapterId, memberId: invited.memberId });
  assert.throws(() => step(hostileRecord, "accept", member, {}, { explicitConsent: true }), /INVALID_CHAPTER_MEMBERSHIP_RECORD/);
  for (const now of ["2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "December 20, 2026"]) {
    assert.throws(() => transitionChapterMembership(invited, { type: "accept" }, member, { ...context, now, explicitConsent: true }), /INVALID_NOW/);
  }
});


test("chapter membership creation and transitions require explicit canonical UTC time", () => {
  const missingCreateTime = {
    auditEventId: "audit-1", memberTenantId: "tenant-1",
    memberEligible: true, existingMembership: false,
  };
  assert.throws(
    () => createChapterMembership(chapter, { membershipId: "m", memberId: "member-1" }, admin, missingCreateTime),
    /INVALID_NOW/,
  );
  const invited = create();
  assert.throws(
    () => transitionChapterMembership(invited, { type: "accept" }, member, { auditEventId: "audit-1", explicitConsent: true }),
    /INVALID_NOW/,
  );
  for (const now of ["2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "December 20, 2026"]) {
    assert.throws(
      () => transitionChapterMembership(invited, { type: "accept" }, member, { ...context, now, explicitConsent: true }),
      /INVALID_NOW/,
    );
  }
});

test("chapter membership snapshots reject accessors without invoking getters", () => {
  let getterCalls = 0;
  const hostileContext = { ...context, memberTenantId: "tenant-1", memberEligible: true };
  Object.defineProperty(hostileContext, "existingMembership", {
    enumerable: true, get() { getterCalls += 1; return false; },
  });
  assert.throws(
    () => createChapterMembership(chapter, { membershipId: "m", memberId: "member-1" }, admin, hostileContext),
    /ACCESSOR_CHAPTER_CONTEXT_REJECTED/,
  );
  const hostileRecord = create();
  Object.defineProperty(hostileRecord, "status", {
    enumerable: true, get() { getterCalls += 1; return "invited"; },
  });
  assert.throws(
    () => transitionChapterMembership(hostileRecord, { type: "accept" }, member, { ...context, explicitConsent: true }),
    /ACCESSOR_CHAPTER_MEMBERSHIP_REJECTED/,
  );
  assert.equal(getterCalls, 0);
});


test("chapter membership transitions require the observed version and reject stale writers", () => {
  const invited = create();
  assert.equal(invited.version, 0);
  assert.throws(() => transitionChapterMembership(invited, { type: "accept" }, member, { ...context, explicitConsent: true }), /EXPECTED_CHAPTER_MEMBERSHIP_VERSION_REQUIRED/);
  assert.throws(() => transitionChapterMembership(invited, { type: "accept", expectedVersion: 1 }, member, { ...context, explicitConsent: true }), /CHAPTER_MEMBERSHIP_VERSION_CONFLICT/);
  const active = step(invited, "accept", member, {}, { explicitConsent: true });
  assert.equal(active.version, 1);
  const suspended = step(active, "suspend", admin, { reasonCode: "POLICY_REVIEW" });
  assert.equal(suspended.version, 2);
});
