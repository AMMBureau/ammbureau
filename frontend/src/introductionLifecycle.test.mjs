import test from "node:test";
import assert from "node:assert/strict";
import { isIntroductionParticipant, isIntroductionTerminal, transitionIntroduction } from "./introductionLifecycle.mjs";

const base = () => ({ id: "intro-1", tenantId: "tenant-1", requesterId: "member-a", recipientId: "member-b", status: "draft", meetingProposal: null });
const now = "2026-12-20T12:00:00.000Z";
const future = "2026-12-22T10:00:00+00:00";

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
