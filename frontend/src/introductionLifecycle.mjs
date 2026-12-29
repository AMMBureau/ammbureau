import { assertPlainDataRecord, snapshotPlainDataRecord } from "./plainDataContract.mjs";

const PARTICIPANT_STATUSES = new Set(["requested", "accepted", "meeting-proposed", "meeting-confirmed"]);
const TERMINAL_STATUSES = new Set(["declined", "withdrawn", "cancelled", "completed"]);

function requireText(value, field) {
  if (
    typeof value !== "string" || value.length === 0 || value.length > 128 ||
    value.trim() !== value ||
    [...value].some((character) => {
      const code = character.codePointAt(0);
      return code <= 31 || code === 127;
    })
  ) {
    throw new TypeError(`INVALID_${field.toUpperCase()}`);
  }
}

function requireParticipant(record, actorId) {
  requireText(actorId, "actor_id");
  if (actorId !== record.requesterId && actorId !== record.recipientId) {
    throw new Error("ACTOR_NOT_PARTICIPANT");
  }
}

function requireStatus(record, expected) {
  if (!expected.includes(record.status)) {
    throw new Error("INVALID_STATUS_TRANSITION");
  }
}

function canonicalTimestamp(value, field) {
  requireText(value, field);
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) {
    throw new TypeError(`INVALID_${field.toUpperCase()}`);
  }
  return parsed;
}

/**
 * Apply one deterministic member-introduction transition.
 * This is a domain contract helper, not an authorization boundary: callers must
 * authenticate the actor and load the record within the authorized tenant.
 * Records, commands, options and nested meeting proposals must be plain data;
 * inherited properties and accessors are rejected before any field is read.
 */
export function transitionIntroduction(record, command, actorId, options = {}) {
  record = snapshotPlainDataRecord(record, "introduction");
  command = snapshotPlainDataRecord(command, "introduction_command");
  options = snapshotPlainDataRecord(options, "introduction_options");
  for (const field of ["id", "tenantId", "requesterId", "recipientId", "status"]) {
    requireText(record[field], field);
  }
  if (record.requesterId === record.recipientId) {
    throw new Error("SELF_INTRODUCTION_NOT_ALLOWED");
  }
  if (TERMINAL_STATUSES.has(record.status)) {
    throw new Error("INTRODUCTION_TERMINAL");
  }
  requireText(actorId, "actor_id");
  if (options.now === undefined) throw new TypeError("INTRODUCTION_NOW_REQUIRED");
  const now = options.now;
  const nowMs = canonicalTimestamp(now, "now");

  const next = { ...record, updatedAt: now };

  switch (command.type) {
    case "submit":
      requireStatus(record, ["draft"]);
      if (actorId !== record.requesterId) throw new Error("REQUESTER_REQUIRED");
      next.status = "requested";
      break;
    case "accept":
    case "decline":
      requireStatus(record, ["requested"]);
      if (actorId !== record.recipientId) throw new Error("RECIPIENT_REQUIRED");
      next.status = command.type === "accept" ? "accepted" : "declined";
      break;
    case "withdraw":
      requireStatus(record, ["requested", "accepted", "meeting-proposed"]);
      if (actorId !== record.requesterId) throw new Error("REQUESTER_REQUIRED");
      next.status = "withdrawn";
      next.meetingProposal = null;
      break;
    case "propose-meeting": {
      requireStatus(record, ["accepted"]);
      requireParticipant(record, actorId);
      assertPlainDataRecord(command, "introduction_command");
      const startsAt = command.startsAt;
      requireText(startsAt, "meeting_start");
      const parsedStart = Date.parse(startsAt);
      if (!Number.isFinite(parsedStart) || !/(?:Z|[+-][0-9]{2}:[0-9]{2})$/i.test(startsAt.trim())) {
        throw new TypeError("MEETING_TIMEZONE_REQUIRED");
      }
      if (parsedStart <= nowMs) throw new Error("MEETING_MUST_BE_FUTURE");
      const note = command.note ?? "";
      if (typeof note !== "string" || note.length > 500) throw new TypeError("INVALID_MEETING_NOTE");
      next.status = "meeting-proposed";
      next.meetingProposal = { startsAt: new Date(parsedStart).toISOString(), proposedBy: actorId, note };
      break;
    }
    case "confirm-meeting":
      requireStatus(record, ["meeting-proposed"]);
      requireParticipant(record, actorId);
      assertPlainDataRecord(record.meetingProposal, "meeting_proposal");
      requireText(record.meetingProposal.proposedBy, "meeting_proposer");
      if (record.meetingProposal.proposedBy === actorId) {
        throw new Error("PROPOSER_CANNOT_CONFIRM_OWN_PROPOSAL");
      }
      next.status = "meeting-confirmed";
      break;
    case "cancel-meeting":
      requireStatus(record, ["meeting-proposed", "meeting-confirmed"]);
      requireParticipant(record, actorId);
      next.status = "cancelled";
      next.meetingProposal = null;
      break;
    case "complete":
      requireStatus(record, ["meeting-confirmed"]);
      requireParticipant(record, actorId);
      next.status = "completed";
      break;
    default:
      throw new Error("UNKNOWN_INTRODUCTION_COMMAND");
  }
  const currentVersion = record.version ?? 0;
  if (!Number.isSafeInteger(currentVersion) || currentVersion < 0) throw new Error("INVALID_INTRODUCTION_VERSION");
  if (!Number.isSafeInteger(command.expectedVersion) || command.expectedVersion < 0) throw new Error("EXPECTED_INTRODUCTION_VERSION_REQUIRED");
  if (command.expectedVersion !== currentVersion) throw new Error("INTRODUCTION_VERSION_CONFLICT");
  next.version = currentVersion + 1;
  return next;
}

export function isIntroductionTerminal(status) {
  return typeof status === "string" && TERMINAL_STATUSES.has(status);
}

export function isIntroductionParticipant(record, actorId) {
  try {
    assertPlainDataRecord(record, "introduction");
    return typeof actorId === "string" && (actorId === record.requesterId || actorId === record.recipientId);
  } catch {
    return false;
  }
}
