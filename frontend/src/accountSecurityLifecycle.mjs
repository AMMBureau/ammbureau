const ADMIN = new Set(["platform_admin", "security_admin"]);
const HASH = /^[a-f0-9]{64}$/i;
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function validNow(context) {
  const value = context.now ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(value))) throw new TypeError("INVALID_NOW");
  return value;
}
function scope(account, actor) {
  text(account?.id, "account_id"); text(account?.tenantId, "account_tenant_id");
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id");
  if (actor.tenantId !== account.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
}
function owner(account, actor) {
  scope(account, actor);
  if (actor.id !== account.id) throw new Error("ACCOUNT_OWNER_REQUIRED");
}
function stepUp(context, now) {
  if (context.stepUpVerified !== true) throw new Error("STEP_UP_AUTH_REQUIRED");
  const at = Date.parse(context.stepUpVerifiedAt);
  const current = Date.parse(now);
  if (!Number.isFinite(at) || at > current || current - at > 10 * 60 * 1000) throw new Error("STEP_UP_AUTH_EXPIRED");
}
function sessionVersion(account) {
  if (!Number.isInteger(account.sessionVersion) || account.sessionVersion < 0) throw new Error("INVALID_SESSION_VERSION");
  return account.sessionVersion + 1;
}
function recoveryHashes(values) {
  if (!Array.isArray(values) || values.length < 8 || values.length > 20 ||
      values.some((value) => typeof value !== "string" || !HASH.test(value)) ||
      new Set(values.map((value) => value.toLowerCase())).size !== values.length) throw new Error("INVALID_RECOVERY_CODE_HASHES");
  return values.map((value) => value.toLowerCase());
}

/**
 * Account security state contract. Password hashing, TOTP/passkey cryptography,
 * KMS encryption, token issuance and database/session revocation are performed
 * by trusted server services. This helper accepts only proof flags and encrypted
 * secret/hash references supplied after those services have verified them.
 */
export function revokeAccountSessions(account, actor, command, context = {}) {
  scope(account, actor);
  const now = validNow(context);
  if (actor.id === account.id) stepUp(context, now);
  else {
    if (!ADMIN.has(actor.role) || context.adminAuthorizationVerified !== true) throw new Error("SESSION_ADMIN_AUTH_REQUIRED");
    stepUp(context, now);
  }
  text(command?.reasonCode, "reason_code"); audit(context);
  return { ...account, sessionVersion: sessionVersion(account), sessionsRevokedAt: now,
    sessionsRevokedBy: actor.id, sessionRevocationReasonCode: command.reasonCode,
    lastSecurityAuditEventId: context.auditEventId };
}

export function completeMfaEnrollment(account, actor, command, context = {}) {
  owner(account, actor);
  const now = validNow(context); audit(context); stepUp(context, now);
  if (account.active !== true || account.mfaEnabled === true) throw new Error("MFA_ENROLLMENT_NOT_ALLOWED");
  if (context.pendingSecretVerified !== true || context.encryptedSecretVerified !== true) throw new Error("MFA_ENROLLMENT_PROOF_REQUIRED");
  text(account.mfaPendingSecretEncrypted, "pending_mfa_secret");
  const pendingExpiry = Date.parse(account.mfaPendingSecretExpiresAt);
  if (!Number.isFinite(pendingExpiry) || pendingExpiry <= Date.parse(now)) throw new Error("MFA_PENDING_SECRET_EXPIRED");
  text(command?.mfaSecretEncrypted, "mfa_secret_encrypted");
  const hashes = recoveryHashes(command.recoveryCodeHashes);
  return { ...account, mfaEnabled: true, mfaSecretEncrypted: command.mfaSecretEncrypted,
    mfaPendingSecretEncrypted: undefined, mfaPendingSecretExpiresAt: undefined,
    mfaRecoveryCodeHashes: hashes, mfaEnabledAt: now,
    sessionVersion: sessionVersion(account), lastSecurityAuditEventId: context.auditEventId };
}

export function consumeMfaRecoveryCode(account, actor, command, context = {}) {
  owner(account, actor);
  const now = validNow(context); audit(context);
  if (account.mfaEnabled !== true || !Array.isArray(account.mfaRecoveryCodeHashes)) throw new Error("MFA_NOT_ENABLED");
  text(command?.recoveryCodeHash, "recovery_code_hash");
  if (!HASH.test(command.recoveryCodeHash)) throw new Error("INVALID_RECOVERY_CODE_HASH");
  const target = command.recoveryCodeHash.toLowerCase();
  if (!account.mfaRecoveryCodeHashes.includes(target)) throw new Error("RECOVERY_CODE_INVALID_OR_USED");
  return { ...account, mfaRecoveryCodeHashes: account.mfaRecoveryCodeHashes.filter((value) => value !== target),
    lastRecoveryCodeUsedAt: now, lastSecurityAuditEventId: context.auditEventId };
}

export function rotateMfaRecoveryCodes(account, actor, command, context = {}) {
  owner(account, actor);
  const now = validNow(context); audit(context); stepUp(context, now);
  if (account.mfaEnabled !== true) throw new Error("MFA_NOT_ENABLED");
  if (context.mfaProofVerified !== true) throw new Error("MFA_PROOF_REQUIRED");
  const hashes = recoveryHashes(command?.recoveryCodeHashes);
  if (hashes.some((hash) => (account.mfaRecoveryCodeHashes ?? []).includes(hash))) throw new Error("RECOVERY_CODE_REUSE_NOT_ALLOWED");
  return { ...account, mfaRecoveryCodeHashes: hashes, recoveryCodesRotatedAt: now,
    sessionVersion: sessionVersion(account), lastSecurityAuditEventId: context.auditEventId };
}

export function disableMfa(account, actor, command, context = {}) {
  owner(account, actor);
  const now = validNow(context); audit(context); stepUp(context, now);
  if (account.mfaEnabled !== true) throw new Error("MFA_NOT_ENABLED");
  if (context.alternateFactorVerified !== true) throw new Error("ALTERNATE_FACTOR_REQUIRED");
  text(command?.reasonCode, "reason_code");
  return { ...account, mfaEnabled: false, mfaSecretEncrypted: undefined,
    mfaPendingSecretEncrypted: undefined, mfaPendingSecretExpiresAt: undefined,
    mfaRecoveryCodeHashes: [], mfaDisabledAt: now, mfaDisableReasonCode: command.reasonCode,
    sessionVersion: sessionVersion(account), lastSecurityAuditEventId: context.auditEventId };
}

export function recordPasswordChange(account, actor, context = {}) {
  owner(account, actor);
  const now = validNow(context); audit(context); stepUp(context, now);
  if (context.passwordHashUpdated !== true) throw new Error("PASSWORD_HASH_UPDATE_REQUIRED");
  return { ...account, passwordChangedAt: now, sessionVersion: sessionVersion(account),
    lastSecurityAuditEventId: context.auditEventId };
}
