import test from "node:test";
import assert from "node:assert/strict";
import { transitionChapterEvent } from "./chapterEventLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const admin = { id: "organizer-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "chapter-organizer" };
const member = { id: "member-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "member" };
const base = () => ({ id: "event-1", tenantId: "tenant-1", chapterId: "chapter-1", status: "draft", title: "Community introduction session", startsAt: "2026-12-21T12:00:00.000Z", endsAt: "2026-12-21T13:00:00.000Z", capacity: 2 });
const step = (record, type, actor, fields = {}, extra = {}) => transitionChapterEvent(record, { type, ...fields }, actor, { ...context, ...extra });
test("chapter event publishing and registration intent are guarded", () => {
  const published = step(base(), "publish", admin);
  const registered = step(published, "register", member, { memberId: "member-1" }, { confirmedRegistrationCount: 1 });
  assert.equal(published.status, "published");
  assert.equal(registered.registrationIntent.status, "pending-capacity-reservation");
  assert.equal(registered.lastAuditEventId, "audit-1");
});
test("chapter and tenant scope, capacity and duplicate registration fail closed", () => {
  assert.throws(() => step(base(), "publish", { ...admin, chapterId: "chapter-2" }), /CHAPTER_SCOPE_MISMATCH/);
  const published = step(base(), "publish", admin);
  assert.throws(() => step(published, "register", member, { memberId: "member-1" }, { confirmedRegistrationCount: 2 }), /EVENT_FULL/);
  assert.throws(() => step(published, "register", member, { memberId: "member-1" }, { confirmedRegistrationCount: 0, registrationAlreadyExists: true }), /ALREADY_REGISTERED/);
  const closed = step(published, "close-registration", admin);
  assert.throws(() => step(closed, "register", member, { memberId: "member-1" }, { confirmedRegistrationCount: 0 }), /EVENT_REGISTRATION_CLOSED/);
  assert.throws(() => step(published, "register", { ...member, id: "someone-else" }, { memberId: "member-1" }, { confirmedRegistrationCount: 0 }), /SELF_REGISTRATION_ONLY/);
});
test("invalid event windows and unaudited commands are rejected", () => {
  assert.throws(() => step({ ...base(), endsAt: "2026-12-21T11:00:00.000Z" }, "publish", admin), /INVALID_EVENT_WINDOW/);
  assert.throws(() => transitionChapterEvent(base(), { type: "publish" }, admin, { now: context.now }), /INVALID_AUDIT_EVENT_ID/);
});
