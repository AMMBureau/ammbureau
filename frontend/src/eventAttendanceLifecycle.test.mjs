import test from "node:test";
import assert from "node:assert/strict";
import { createEventRegistration, transitionEventRegistration } from "./eventAttendanceLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const member = { id: "member-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "member" };
const organizer = { id: "organizer-1", tenantId: "tenant-1", chapterId: "chapter-1", role: "chapter-organizer" };
const event = () => ({ id: "event-1", tenantId: "tenant-1", chapterId: "chapter-1", status: "published", startsAt: "2026-12-21T12:00:00.000Z", endsAt: "2026-12-21T14:00:00.000Z", capacity: 1, waitlistEnabled: true });
const create = (extra = {}) => { const { event: eventOverrides = {}, ...contextOverrides } = extra; return createEventRegistration({ ...event(), ...eventOverrides }, { registrationId: "registration-1", memberId: "member-1", idempotencyKey: "idem-1" }, member, { ...context, registrationOpen: true, memberEligible: true, alreadyRegistered: false, confirmedCount: 0, ...contextOverrides }); };
const step = (registration, type, actor, fields = {}, extra = {}) => transitionEventRegistration(event(), registration, { expectedVersion: registration.version ?? 0, type, ...fields }, actor, { ...context, ...extra });
test("event registration confirms within capacity and queues overflow on waitlist", () => {
  assert.equal(create().status, "confirmed");
  assert.equal(create({ confirmedCount: 1 }).status, "waitlisted");
  assert.throws(() => create({ confirmedCount: 1, event: { waitlistEnabled: false } }), /EVENT_FULL/);
});
test("waitlist promotion requires available capacity and chapter staff", () => {
  const waiting = create({ confirmedCount: 1 });
  assert.throws(() => step(waiting, "promote", member, {}, { confirmedCount: 0 }), /EVENT_STAFF_REQUIRED/);
  assert.throws(() => step(waiting, "promote", organizer, {}, { confirmedCount: 1 }), /WAITLIST_PROMOTION_NOT_ALLOWED/);
  assert.equal(step(waiting, "promote", organizer, {}, { confirmedCount: 0 }).status, "confirmed");
});
test("check-in and no-show are constrained to the event time window", () => {
  const confirmed = create();
  assert.throws(() => step(confirmed, "check-in", organizer, {}, { now: "2026-12-21T11:00:00.000Z" }), /OUTSIDE_EVENT_WINDOW/);
  assert.equal(step(confirmed, "check-in", organizer, {}, { now: "2026-12-21T12:30:00.000Z" }).status, "attended");
  assert.throws(() => step(confirmed, "mark-no-show", organizer, {}, { now: "2026-12-21T13:00:00.000Z" }), /NO_SHOW_NOT_YET_ALLOWED/);
  assert.equal(step(confirmed, "mark-no-show", organizer, {}, { now: "2026-12-21T14:01:00.000Z" }).status, "no_show");
});
test("tenant/chapter scope, duplicate registration and audit are enforced", () => {
  assert.throws(() => create({ alreadyRegistered: true }), /DUPLICATE_EVENT_REGISTRATION/);
  assert.throws(() => create({ registrationOpen: false }), /REGISTRATION_CLOSED/);
  assert.throws(() => createEventRegistration(event(), { registrationId: "r", memberId: "member-1", idempotencyKey: "i" }, { ...member, tenantId: "tenant-2" }, { ...context, registrationOpen: true, memberEligible: true, confirmedCount: 0 }), /EVENT_SCOPE_MISMATCH/);
  assert.throws(() => createEventRegistration(event(), { registrationId: "r", memberId: "member-1", idempotencyKey: "i" }, member, { now: context.now, registrationOpen: true, memberEligible: true, confirmedCount: 0 }), /INVALID_AUDIT_EVENT_ID/);
});


test("event attendance requires explicit canonical caller time and detached inputs", () => {
  const eventRecord = event();
  const command = { registrationId: "registration-no-clock", memberId: "member-1", idempotencyKey: "idem-no-clock" };
  assert.throws(() => createEventRegistration(eventRecord, command, member, { auditEventId: "audit-1", registrationOpen: true, memberEligible: true, alreadyRegistered: false, confirmedCount: 0 }), /EVENT_ATTENDANCE_NOW_REQUIRED/);
  let calls = 0;
  const hostileActor = Object.defineProperty({ id: "member-1", tenantId: "tenant-1", chapterId: "chapter-1" }, "role", { enumerable: true, get() { calls += 1; return "member"; } });
  assert.throws(() => createEventRegistration(eventRecord, command, hostileActor, { ...context, registrationOpen: true, memberEligible: true, alreadyRegistered: false, confirmedCount: 0 }), /ACCESSOR_EVENT_REGISTRATION_ACTOR_REJECTED/);
  assert.equal(calls, 0);
  const registration = create();
  assert.throws(() => transitionEventRegistration(eventRecord, registration, { type: "cancel" }, member, { auditEventId: "audit-1" }), /EVENT_ATTENDANCE_NOW_REQUIRED/);
});


test("event registration transitions require observed versions and reject stale writes", () => {
  const current = create();
  assert.equal(current.version, 0);
  assert.throws(() => transitionEventRegistration(event(), current, { type: "cancel" }, member, context), /EXPECTED_EVENT_REGISTRATION_VERSION_REQUIRED/);
  assert.throws(() => transitionEventRegistration(event(), current, { type: "cancel", expectedVersion: 1 }, member, context), /EVENT_REGISTRATION_VERSION_CONFLICT/);
  const cancelled = step(current, "cancel", member);
  assert.equal(cancelled.version, 1);
  assert.equal(current.status, "confirmed");
  assert.equal(current.version, 0);
});
