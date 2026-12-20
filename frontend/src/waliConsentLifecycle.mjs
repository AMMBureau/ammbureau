const ALLOWED_SCOPES = new Set(["review-introductions", "coordinate-meetings", "receive-safety-notices"]);

function requireText(value, field) {
  if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`);
}

function normalizeScopes(scopes) {
  if (!Array.isArray(scopes) || scopes.length === 0) throw new Error("CONSENT_SCOPES_REQUIRED");
  const unique = [...new Set(scopes)];
  if (unique.some((scope) => typeof scope !== "string" || !ALLOWED_SCOPES.has(scope))) throw new Error("INVALID_CONSENT_SCOPE");
  return unique.sort();
}

/**
 * Apply an explicit, revocable Wali/family invitation transition.
 * This records member-selected consent only; it does not verify identity,
 * legal guardianship, relationship or authority. Server authorization and
 * tenant-scoped persistence are required for every transition.
 */
export function transitionWaliInvitation(record, command, actor, context = {}) {
  if (!record || typeof record !== "object" || Array.isArray(record)) throw new TypeError("INVALID_WALI_INVITATION");
  for (const field of ["id", "tenantId", "memberId", "inviteeId", "status"]) requireText(record[field], field);
  if (record.memberId === record.inviteeId) throw new Error("SELF_INVITATION_NOT_ALLOWED");
  requireText(actor?.id, "actor_id");
  const now = context.now ?? new Date().toISOString();
  requireText(now, "now");
  if (!Number.isFinite(Date.parse(now))) throw new TypeError("INVALID_NOW");
  const next = { ...record, updatedAt: now };

  switch (command?.type) {
    case "send":
      if (record.status !== "draft" || actor.id !== record.memberId) throw new Error("INVITATION_SEND_NOT_ALLOWED");
      requireText(record.expiresAt, "expires_at");
      if (!Number.isFinite(Date.parse(record.expiresAt)) || Date.parse(record.expiresAt) <= Date.parse(now)) throw new Error("INVITATION_EXPIRY_INVALID");
      next.requestedScopes = normalizeScopes(command.scopes);
      next.status = "pending";
      next.sentAt = now;
      break;
    case "accept":
      if (record.status !== "pending" || actor.id !== record.inviteeId) throw new Error("INVITATION_ACCEPT_NOT_ALLOWED");
      const acceptExpiresAt = Date.parse(record.expiresAt);
      if (!Number.isFinite(acceptExpiresAt) || acceptExpiresAt <= Date.parse(now)) throw new Error("INVITATION_EXPIRED");
      const granted = normalizeScopes(command.scopes);
      if (granted.some((scope) => !record.requestedScopes?.includes(scope))) throw new Error("SCOPE_NOT_REQUESTED");
      next.grantedScopes = granted;
      next.status = "accepted";
      next.acceptedAt = now;
      break;
    case "decline":
      if (record.status !== "pending" || actor.id !== record.inviteeId) throw new Error("INVITATION_DECLINE_NOT_ALLOWED");
      next.status = "declined";
      next.grantedScopes = [];
      break;
    case "revoke":
      if (record.status !== "pending" && record.status !== "accepted") throw new Error("INVITATION_REVOKE_NOT_ALLOWED");
      if (actor.id !== record.memberId) throw new Error("MEMBER_CONTROL_REQUIRED");
      next.status = "revoked";
      next.grantedScopes = [];
      next.revokedAt = now;
      break;
    case "expire":
      if (record.status !== "pending" || actor.role !== "system") throw new Error("INVITATION_EXPIRY_NOT_ALLOWED");
      const expireAtMs = Date.parse(record.expiresAt);
      if (!Number.isFinite(expireAtMs)) throw new Error("INVITATION_EXPIRY_INVALID");
      if (expireAtMs > Date.parse(now)) throw new Error("INVITATION_NOT_EXPIRED");
      next.status = "expired";
      next.grantedScopes = [];
      break;
    default:
      throw new Error("UNKNOWN_WALI_INVITATION_COMMAND");
  }
  return next;
}

export function hasWaliConsent(record, scope) {
  return Boolean(record && record.status === "accepted" && ALLOWED_SCOPES.has(scope) && Array.isArray(record.grantedScopes) && record.grantedScopes.includes(scope));
}
