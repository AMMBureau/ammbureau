import test from "node:test";
import assert from "node:assert/strict";
import { isIntroductionParticipant, isIntroductionTerminal, transitionIntroduction as applyIntroductionTransition } from "./introductionLifecycle.mjs";

const base = () => ({ id: "intro-1", tenantId: "tenant-1", requesterId: "member-a", recipientId: "member-b", status: "draft", meetingProposal: null });
const now = "2026-12-20T12:00:00.000Z";
const future = "2026-12-22T10:00:00+00:00";

const transitionIntroduction = (record, command, actorId, options = {}) => applyIntroductionTransition(record, { expectedVersion: record.version ?? 0, ...command }, actorId, options);

test("requester submits and recipient accepts an introduction", () => {
  const requested = transitionIntroduction(base(), { type: "submit" }, "member-a", { now });
  assert.equal(requested.status, "requested");
  assert.equal(transitionIntroduction(requested, { type: "accept" }, "member-b", { now }).status, "accepted");
});

test("only the recipient can accept or decline", () => {
  const requested = { ...base(), status: "requested" };
  assert.throws(() => transitionIntroduction(requested, { type: "accept" }, "member-a", { now }), /RECIPIENT_REQUIRED/);
  assert.equal(transitionIntroduction(requested, { type: "decline" }, "member-b", { now }).status, "declined");
});

test("meeting proposal requires participant, future time and explicit timezone", () => {
  const accepted = { ...base(), status: "accepted" };
  assert.throws(() => transitionIntroduction(accepted, { type: "propose-meeting", startsAt: "2026-12-22T10:00:00" }, "member-a", { now }), /MEETING_TIMEZONE_REQUIRED/);
  assert.throws(() => transitionIntroduction(accepted, { type: "propose-meeting", startsAt: "2026-12-19T10:00:00Z" }, "member-a", { now }), /MEETING_MUST_BE_FUTURE/);
  assert.throws(() => transitionIntroduction(accepted, { type: "propose-meeting", startsAt: future }, "other-member", { now }), /ACTOR_NOT_PARTICIPANT/);
  const proposed = transitionIntroduction(accepted, { type: "propose-meeting", startsAt: future }, "member-a", { now });
  assert.equal(proposed.status, "meeting-proposed");
  assert.equal(proposed.meetingProposal.proposedBy, "member-a");
});

test("the other participant confirms; proposer cannot self-confirm", () => {
  const proposed = transitionIntroduction({ ...base(), status: "accepted" }, { type: "propose-meeting", startsAt: future }, "member-a", { now });
  assert.throws(() => transitionIntroduction(proposed, { type: "confirm-meeting" }, "member-a", { now }), /PROPOSER_CANNOT_CONFIRM_OWN_PROPOSAL/);
  assert.equal(transitionIntroduction(proposed, { type: "confirm-meeting" }, "member-b", { now }).status, "meeting-confirmed");
});

test("withdrawal, cancellation and completion close the workflow", () => {
  const requested = { ...base(), status: "requested" };
  const withdrawn = transitionIntroduction(requested, { type: "withdraw" }, "member-a", { now });
  assert.equal(withdrawn.status, "withdrawn");
  assert.equal(isIntroductionTerminal(withdrawn.status), true);
  const proposed = transitionIntroduction({ ...base(), status: "accepted" }, { type: "propose-meeting", startsAt: future }, "member-a", { now });
  const confirmed = transitionIntroduction(proposed, { type: "confirm-meeting" }, "member-b", { now });
  assert.equal(transitionIntroduction(confirmed, { type: "complete" }, "member-a", { now }).status, "completed");
  assert.equal(transitionIntroduction(proposed, { type: "cancel-meeting" }, "member-b", { now }).status, "cancelled");
});

test("rejects cross-tenant-unaware, self, terminal and unknown transitions", () => {
  assert.throws(() => transitionIntroduction({ ...base(), requesterId: "same", recipientId: "same" }, { type: "submit" }, "same", { now }), /SELF_INTRODUCTION_NOT_ALLOWED/);
  assert.throws(() => transitionIntroduction({ ...base(), status: "declined" }, { type: "submit" }, "member-a", { now }), /INTRODUCTION_TERMINAL/);
  assert.throws(() => transitionIntroduction(base(), { type: "unknown" }, "member-a", { now }), /UNKNOWN_INTRODUCTION_COMMAND/);
  assert.equal(isIntroductionParticipant(base(), "member-b"), true);
  assert.equal(isIntroductionParticipant(base(), "stranger"), false);
});


test("lifecycle rejects inherited records and accessor-backed commands without invoking getters", () => {
  let calls = 0;
  const inherited = Object.assign(Object.create({ id: "intro-1" }), {
    tenantId: "tenant-1", requesterId: "member-a", recipientId: "member-b", status: "draft",
  });
  assert.throws(() => transitionIntroduction(inherited, { type: "submit" }, "member-a", { now }), /INVALID_INTRODUCTION_RECORD/);

  const accessorRecord = Object.defineProperty({ ...base() }, "status", {
    enumerable: true, get() { calls += 1; return "draft"; },
  });
  assert.throws(() => transitionIntroduction(accessorRecord, { type: "submit" }, "member-a", { now }), /ACCESSOR_INTRODUCTION_REJECTED/);

  const accessorCommand = Object.defineProperty({}, "type", {
    enumerable: true, get() { calls += 1; return "submit"; },
  });
  assert.throws(() => applyIntroductionTransition(base(), accessorCommand, "member-a", { now }), /ACCESSOR_INTRODUCTION_COMMAND_REJECTED/);
  assert.equal(calls, 0);
});

test("lifecycle rejects accessor-backed options and non-canonical timestamps", () => {
  let calls = 0;
  const accessorOptions = Object.defineProperty({}, "now", {
    enumerable: true, get() { calls += 1; return now; },
  });
  assert.throws(() => transitionIntroduction(base(), { type: "submit" }, "member-a", accessorOptions), /ACCESSOR_INTRODUCTION_OPTIONS_REJECTED/);
  for (const invalid of ["2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "December 20, 2026"]) {
    assert.throws(() => transitionIntroduction(base(), { type: "submit" }, "member-a", { now: invalid }), /INVALID_NOW/);
  }
  assert.equal(calls, 0);
});

test("meeting confirmation rejects malformed or accessor-backed proposal records", () => {
  const malformed = { ...base(), status: "meeting-proposed", meetingProposal: Object.create({ proposedBy: "member-a" }) };
  assert.throws(() => transitionIntroduction(malformed, { type: "confirm-meeting" }, "member-b", { now }), /INVALID_MEETING_PROPOSAL_RECORD/);
  let calls = 0;
  const accessorProposal = Object.defineProperty({}, "proposedBy", {
    enumerable: true, get() { calls += 1; return "member-a"; },
  });
  assert.throws(() => transitionIntroduction({ ...base(), status: "meeting-proposed", meetingProposal: accessorProposal }, { type: "confirm-meeting" }, "member-b", { now }), /ACCESSOR_MEETING_PROPOSAL_REJECTED/);
  assert.equal(calls, 0);
});

test("participant and terminal predicates fail closed for hostile inputs", () => {
  let calls = 0;
  const hostile = Object.defineProperty({}, "requesterId", {
    enumerable: true, get() { calls += 1; return "member-a"; },
  });
  assert.equal(isIntroductionParticipant(hostile, "member-a"), false);
  assert.equal(isIntroductionParticipant(base(), new String("member-a")), false);
  assert.equal(isIntroductionTerminal(new String("declined")), false);
  assert.equal(calls, 0);
});

test("introduction identity fields reject padding, control characters and oversized values", () => {
  for (const invalid of [" member-a", "member-a ", "member" + String.fromCharCode(0) + "a", "x".repeat(129)]) {
    assert.throws(() => transitionIntroduction({ ...base(), requesterId: invalid },
      { type: "submit" }, invalid, { now }), /INVALID_REQUESTERID/);
  }
  for (const invalid of [" tenant-1", "tenant-1 ", "tenant" + String.fromCharCode(127) + "1", "x".repeat(129)]) {
    assert.throws(() => transitionIntroduction({ ...base(), tenantId: invalid },
      { type: "submit" }, "member-a", { now }), /INVALID_TENANTID/);
  }
});


test("introduction lifecycle requires explicit caller time and detached input snapshots", () => {
  const record = { id: "intro-1", tenantId: "tenant-1", requesterId: "member-a", recipientId: "member-b", status: "draft" };
  assert.throws(() => transitionIntroduction(record, { type: "submit" }, "member-a"), /INTRODUCTION_NOW_REQUIRED/);
  let calls = 0;
  const hostileOptions = Object.defineProperty({}, "now", { enumerable: true, get() { calls += 1; return "2026-12-20T12:00:00.000Z"; } });
  assert.throws(() => transitionIntroduction(record, { type: "submit" }, "member-a", hostileOptions), /ACCESSOR_INTRODUCTION_OPTIONS_REJECTED/);
  assert.equal(calls, 0);
});


test("introduction mutations require the observed version and reject stale writes", () => {
  const current = base();
  assert.throws(() => applyIntroductionTransition(current, { type: "submit" }, "member-a", { now }), /EXPECTED_INTRODUCTION_VERSION_REQUIRED/);
  assert.throws(() => applyIntroductionTransition(current, { type: "submit", expectedVersion: 1 }, "member-a", { now }), /INTRODUCTION_VERSION_CONFLICT/);
  const requested = transitionIntroduction(current, { type: "submit" }, "member-a", { now });
  assert.equal(requested.version, 1);
  assert.equal(current.version, undefined);
  assert.throws(() => applyIntroductionTransition(requested, { type: "accept", expectedVersion: 0 }, "member-b", { now }), /INTRODUCTION_VERSION_CONFLICT/);
  const accepted = transitionIntroduction(requested, { type: "accept" }, "member-b", { now });
  assert.equal(accepted.version, 2);
});
