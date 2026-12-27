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


test("chapter event transitions require explicit canonical UTC time", () => {
  assert.throws(
    () => transitionChapterEvent(base(), { type: "publish" }, admin, { auditEventId: "audit-1" }),
    /INVALID_NOW/,
  );
  for (const now of ["2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "December 20, 2026"]) {
    assert.throws(
      () => transitionChapterEvent(base(), { type: "publish" }, admin, { ...context, now }),
      /INVALID_NOW/,
    );
  }
});

test("chapter event transitions snapshot all trust-boundary records without invoking getters", () => {
  let getterCalls = 0;
  const hostileRecord = { ...base() };
  Object.defineProperty(hostileRecord, "status", {
    enumerable: true, get() { getterCalls += 1; return "draft"; },
  });
  assert.throws(
    () => transitionChapterEvent(hostileRecord, { type: "publish" }, admin, context),
    /ACCESSOR_CHAPTER_EVENT_REJECTED/,
  );

  const hostileCommand = { type: "publish" };
  Object.defineProperty(hostileCommand, "type", {
    enumerable: true, get() { getterCalls += 1; return "publish"; },
  });
  assert.throws(
    () => transitionChapterEvent(base(), hostileCommand, admin, context),
    /ACCESSOR_CHAPTER_EVENT_COMMAND_REJECTED/,
  );

  const hostileActor = { ...admin };
  Object.defineProperty(hostileActor, "role", {
    enumerable: true, get() { getterCalls += 1; return "chapter-organizer"; },
  });
  assert.throws(
    () => transitionChapterEvent(base(), { type: "publish" }, hostileActor, context),
    /ACCESSOR_CHAPTER_ACTOR_REJECTED/,
  );

  const hostileContext = { ...context };
  Object.defineProperty(hostileContext, "now", {
    enumerable: true, get() { getterCalls += 1; return context.now; },
  });
  assert.throws(
    () => transitionChapterEvent(base(), { type: "publish" }, admin, hostileContext),
    /ACCESSOR_CHAPTER_EVENT_CONTEXT_REJECTED/,
  );
  assert.equal(getterCalls, 0);
});

test("chapter event transitions reject inherited and hostile Proxy records", () => {
  const inherited = Object.assign(Object.create({ tenantId: "tenant-1" }), {
    id: "event-1", chapterId: "chapter-1", status: "draft",
  });
  assert.throws(
    () => transitionChapterEvent(inherited, { type: "publish" }, admin, context),
    /INVALID_CHAPTER_EVENT_RECORD/,
  );
  const hostile = new Proxy(base(), { ownKeys() { throw new Error("hostile reflection"); } });
  assert.throws(
    () => transitionChapterEvent(hostile, { type: "publish" }, admin, context),
    /INVALID_CHAPTER_EVENT_RECORD/,
  );
});
