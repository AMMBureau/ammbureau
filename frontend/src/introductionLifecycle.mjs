const PARTICIPANT_STATUSES = new Set(["requested", "accepted", "meeting-proposed", "meeting-confirmed"]);
const TERMINAL_STATUSES = new Set(["declined", "withdrawn", "cancelled", "completed"]);

function requireText(value, field) {
  if (typeof value !== "string" || value.trim() === "") {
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

/**
 * Apply one deterministic member-introduction transition.
 * This is a domain contract helper, not an authorization boundary: callers must
 * authenticate the actor and load the record within the authorized tenant.
 */
export function transitionIntroduction(record, command, actorId, options = {}) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    throw new TypeError("INVALID_INTRODUCTION");
  }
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
  const now = options.now ?? new Date().toISOString();
  requireText(now, "now");
  if (!Number.isFinite(Date.parse(now))) throw new TypeError("INVALID_NOW");

  const next = { ...record, updatedAt: now };

  switch (command?.type) {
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
      const startsAt = command.startsAt;
      requireText(startsAt, "meeting_start");
      const parsedStart = Date.parse(startsAt);
      if (!Number.isFinite(parsedStart) || !/(Z|[+-]\d{2}:?\d{2})$/i.test(startsAt)) {
        throw new TypeError("MEETING_TIMEZONE_REQUIRED");
      }
      if (parsedStart <= Date.parse(now)) throw new Error("MEETING_MUST_BE_FUTURE");
      const note = command.note ?? "";
      if (typeof note !== "string" || note.length > 500) throw new TypeError("INVALID_MEETING_NOTE");
      next.status = "meeting-proposed";
      next.meetingProposal = { startsAt: new Date(parsedStart).toISOString(), proposedBy: actorId, note };
      break;
    }
    case "confirm-meeting":
      requireStatus(record, ["meeting-proposed"]);
      requireParticipant(record, actorId);
      if (record.meetingProposal?.proposedBy === actorId) {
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
  return next;
}

export function isIntroductionTerminal(status) {
  return TERMINAL_STATUSES.has(status);
}

export function isIntroductionParticipant(record, actorId) {
  return Boolean(record && (actorId === record.requesterId || actorId === record.recipientId));
}
