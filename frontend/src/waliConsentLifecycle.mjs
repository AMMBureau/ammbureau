import { snapshotPlainDataRecord, assertPlainDataRecord, assertDenseDataArray } from "./plainDataContract.mjs";

const ALLOWED_SCOPES = new Set(["review-introductions", "coordinate-meetings", "receive-safety-notices"]);
const STATUSES = new Set(["draft", "pending", "accepted", "declined", "revoked", "expired"]);

function requireText(value, field) {
  if (
    typeof value !== "string" || value.length === 0 || value.length > 128 ||
    value.trim() !== value ||
    [...value].some((character) => {
      const code = character.codePointAt(0);
      return code <= 31 || code === 127;
    })
  ) throw new TypeError(`INVALID_${field.toUpperCase()}`);
}
function timestamp(value, field) {
  if (typeof value !== "string") throw new TypeError(`INVALID_${field.toUpperCase()}`);
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) {
    throw new TypeError(`INVALID_${field.toUpperCase()}`);
  }
  return value;
}
function normalizeScopes(scopes) {
  assertDenseDataArray(scopes, "wali_consent_scopes");
  if (scopes.length === 0) throw new Error("CONSENT_SCOPES_REQUIRED");
  const normalized = [];
  const seen = new Set();
  for (const scope of scopes) {
    if (typeof scope !== "string" || !ALLOWED_SCOPES.has(scope)) throw new Error("INVALID_CONSENT_SCOPE");
    if (!seen.has(scope)) { seen.add(scope); normalized.push(scope); }
  }
  return normalized.sort();
}
function scope(record, actor) {
  requireText(record.id, "id");
  requireText(record.tenantId, "tenant_id");
  requireText(record.memberId, "member_id");
  requireText(record.inviteeId, "invitee_id");
  requireText(record.status, "status");
  if (!STATUSES.has(record.status)) throw new Error("INVALID_WALI_INVITATION_STATUS");
  requireText(actor.id, "actor_id");
  requireText(actor.tenantId, "actor_tenant_id");
  if (actor.tenantId !== record.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  if (record.memberId === record.inviteeId) throw new Error("SELF_INVITATION_NOT_ALLOWED");
}
function validateInputs(record, command, actor, context) {
  record = snapshotPlainDataRecord(record, "wali_invitation");
  command = snapshotPlainDataRecord(command, "wali_invitation_command");
  actor = snapshotPlainDataRecord(actor, "wali_invitation_actor");
  context = snapshotPlainDataRecord(context, "wali_invitation_context");
  scope(record, actor);
  if (context.now === undefined) throw new TypeError("WALI_CONSENT_NOW_REQUIRED");
  const now = timestamp(context.now, "now");
  return now;
}

/**
 * Apply an explicit, revocable Wali/family invitation transition.
 * This records member-selected consent only; it does not verify identity,
 * legal guardianship, relationship or authority. Server authorization and
 * tenant-scoped atomic persistence are required for every transition.
 */
export function transitionWaliInvitation(record, command, actor, context = {}) {
  const now = validateInputs(record, command, actor, context);
  const next = { ...record, updatedAt: now };

  switch (command.type) {
    case "send":
      if (record.status !== "draft" || actor.id !== record.memberId) throw new Error("INVITATION_SEND_NOT_ALLOWED");
      timestamp(record.expiresAt, "expires_at");
      if (Date.parse(record.expiresAt) <= Date.parse(now)) throw new Error("INVITATION_EXPIRY_INVALID");
      next.requestedScopes = normalizeScopes(command.scopes);
      next.grantedScopes = [];
      next.status = "pending";
      next.sentAt = now;
      break;
    case "accept": {
      if (record.status !== "pending" || actor.id !== record.inviteeId) throw new Error("INVITATION_ACCEPT_NOT_ALLOWED");
      const expiry = Date.parse(timestamp(record.expiresAt, "expires_at"));
      if (expiry <= Date.parse(now)) throw new Error("INVITATION_EXPIRED");
      const requested = normalizeScopes(record.requestedScopes);
      const granted = normalizeScopes(command.scopes);
      if (granted.some((item) => !requested.includes(item))) throw new Error("SCOPE_NOT_REQUESTED");
      next.grantedScopes = granted;
      next.status = "accepted";
      next.acceptedAt = now;
      break;
    }
    case "decline":
      if (record.status !== "pending" || actor.id !== record.inviteeId) throw new Error("INVITATION_DECLINE_NOT_ALLOWED");
      next.status = "declined";
      next.grantedScopes = [];
      next.declinedAt = now;
      break;
    case "revoke":
      if (record.status !== "pending" && record.status !== "accepted") throw new Error("INVITATION_REVOKE_NOT_ALLOWED");
      if (actor.id !== record.memberId && actor.id !== record.inviteeId) {
        throw new Error("CONSENT_PARTICIPANT_REQUIRED");
      }
      next.status = "revoked";
      next.grantedScopes = [];
      next.revokedAt = now;
      next.revokedBy = actor.id;
      break;
    case "expire": {
      if (record.status !== "pending" || actor.role !== "system") throw new Error("INVITATION_EXPIRY_NOT_ALLOWED");
      const expiry = Date.parse(timestamp(record.expiresAt, "expires_at"));
      if (expiry > Date.parse(now)) throw new Error("INVITATION_NOT_EXPIRED");
      next.status = "expired";
      next.grantedScopes = [];
      next.expiredAt = now;
      break;
    }
    default:
      throw new Error("UNKNOWN_WALI_INVITATION_COMMAND");
  }
  return next;
}

export function hasWaliConsent(record, requestedScope, now) {
  try {
    assertPlainDataRecord(record, "wali_invitation");
    requireText(requestedScope, "consent_scope");
    if (now === undefined) return false;
    if (!ALLOWED_SCOPES.has(requestedScope) || record.status !== "accepted") return false;
    // Accepted consent is valid only for the lifetime of the original invitation.
    // Missing or malformed expiry evidence must never create indefinite authority.
    const expiry = Date.parse(timestamp(record.expiresAt, "expires_at"));
    const current = Date.parse(timestamp(now, "now"));
    if (expiry <= current) return false;
    assertDenseDataArray(record.grantedScopes, "wali_granted_scopes");
    return record.grantedScopes.every((item) => typeof item === "string" && ALLOWED_SCOPES.has(item)) &&
      record.grantedScopes.includes(requestedScope);
  } catch {
    return false;
  }
}
