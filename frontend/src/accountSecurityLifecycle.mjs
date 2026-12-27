import { snapshotPlainDataRecord, assertDenseDataArray } from "./plainDataContract.mjs";
const ADMIN = new Set(["platform_admin", "security_admin"]);
const HASH = /^[a-f0-9]{64}$/i;
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context.auditEventId, "audit_event_id"); }
function validNow(context) {
  if (context.now === undefined) throw new TypeError("ACCOUNT_SECURITY_NOW_REQUIRED");
  const value = context.now;
  if (typeof value !== "string") throw new TypeError("INVALID_NOW");
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) throw new TypeError("INVALID_NOW");
  return value;
}
function scope(account, actor) {
  account = snapshotPlainDataRecord(account, "account");
  actor = snapshotPlainDataRecord(actor, "actor");
  text(account.id, "account_id"); text(account.tenantId, "account_tenant_id");
  text(actor.id, "actor_id"); text(actor.tenantId, "actor_tenant_id");
  if (actor.tenantId !== account.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  return [account, actor];
}
function owner(account, actor) {
  [account, actor] = scope(account, actor);
  if (actor.id !== account.id) throw new Error("ACCOUNT_OWNER_REQUIRED");
  return [account, actor];
}
function stepUp(context, now) {
  if (context.stepUpVerified !== true) throw new Error("STEP_UP_AUTH_REQUIRED");
  if (typeof context.stepUpVerifiedAt !== "string") throw new Error("STEP_UP_AUTH_EXPIRED");
  const at = Date.parse(context.stepUpVerifiedAt);
  const current = Date.parse(now);
  if (!Number.isFinite(at) || new Date(at).toISOString() !== context.stepUpVerifiedAt ||
      at > current || current - at > 10 * 60 * 1000) throw new Error("STEP_UP_AUTH_EXPIRED");
}
function sessionVersion(account) {
  if (!Number.isInteger(account.sessionVersion) || account.sessionVersion < 0) throw new Error("INVALID_SESSION_VERSION");
  return account.sessionVersion + 1;
}
function recoveryHashes(values) {
  assertDenseDataArray(values, "recovery_code_hashes");
  if (values.length < 8 || values.length > 20 ||
      values.some((value) => typeof value !== "string" || !HASH.test(value)) ||
      new Set(values.map((value) => value.toLowerCase())).size !== values.length) throw new Error("INVALID_RECOVERY_CODE_HASHES");
  return values.map((value) => value.toLowerCase());
}
function existingRecoveryHashes(account) {
  assertDenseDataArray(account.mfaRecoveryCodeHashes, "stored_recovery_code_hashes");
  if (account.mfaRecoveryCodeHashes.some((value) => typeof value !== "string" || !HASH.test(value))) {
    throw new Error("INVALID_RECOVERY_CODE_HASHES");
  }
  return account.mfaRecoveryCodeHashes.map((value) => value.toLowerCase());
}

/**
 * Account security state contract. Password hashing, TOTP/passkey cryptography,
 * KMS encryption, token issuance and database/session revocation are performed
 * by trusted server services. This helper accepts only proof flags and encrypted
 * secret/hash references supplied after those services have verified them.
 */
export function revokeAccountSessions(account, actor, command, context = {}) {
  [account, actor] = scope(account, actor);
  command = snapshotPlainDataRecord(command, "session_revocation_command");
  context = snapshotPlainDataRecord(context, "security_context");
  const now = validNow(context);
  if (actor.id === account.id) stepUp(context, now);
  else {
    if (!ADMIN.has(actor.role) || context.adminAuthorizationVerified !== true) throw new Error("SESSION_ADMIN_AUTH_REQUIRED");
    stepUp(context, now);
  }
  text(command.reasonCode, "reason_code"); audit(context);
  return { ...account, sessionVersion: sessionVersion(account), sessionsRevokedAt: now,
    sessionsRevokedBy: actor.id, sessionRevocationReasonCode: command.reasonCode,
    lastSecurityAuditEventId: context.auditEventId };
}

export function completeMfaEnrollment(account, actor, command, context = {}) {
  [account, actor] = owner(account, actor);
  command = snapshotPlainDataRecord(command, "mfa_enrollment_command");
  context = snapshotPlainDataRecord(context, "security_context");
  const now = validNow(context); audit(context); stepUp(context, now);
  if (account.active !== true || account.mfaEnabled === true) throw new Error("MFA_ENROLLMENT_NOT_ALLOWED");
  if (context.pendingSecretVerified !== true || context.encryptedSecretVerified !== true) throw new Error("MFA_ENROLLMENT_PROOF_REQUIRED");
  text(account.mfaPendingSecretEncrypted, "pending_mfa_secret");
  if (typeof account.mfaPendingSecretExpiresAt !== "string") throw new Error("MFA_PENDING_SECRET_EXPIRED");
  const pendingExpiry = Date.parse(account.mfaPendingSecretExpiresAt);
  if (!Number.isFinite(pendingExpiry) || new Date(pendingExpiry).toISOString() !== account.mfaPendingSecretExpiresAt ||
      pendingExpiry <= Date.parse(now)) throw new Error("MFA_PENDING_SECRET_EXPIRED");
  text(command.mfaSecretEncrypted, "mfa_secret_encrypted");
  const hashes = recoveryHashes(command.recoveryCodeHashes);
  return { ...account, mfaEnabled: true, mfaSecretEncrypted: command.mfaSecretEncrypted,
    mfaPendingSecretEncrypted: undefined, mfaPendingSecretExpiresAt: undefined,
    mfaRecoveryCodeHashes: hashes, mfaEnabledAt: now,
    sessionVersion: sessionVersion(account), lastSecurityAuditEventId: context.auditEventId };
}

export function consumeMfaRecoveryCode(account, actor, command, context = {}) {
  [account, actor] = owner(account, actor);
  command = snapshotPlainDataRecord(command, "mfa_recovery_command");
  context = snapshotPlainDataRecord(context, "security_context");
  const now = validNow(context); audit(context);
  if (account.mfaEnabled !== true) throw new Error("MFA_NOT_ENABLED");
  const storedHashes = existingRecoveryHashes(account);
  text(command.recoveryCodeHash, "recovery_code_hash");
  if (!HASH.test(command.recoveryCodeHash)) throw new Error("INVALID_RECOVERY_CODE_HASH");
  const target = command.recoveryCodeHash.toLowerCase();
  if (!storedHashes.includes(target)) throw new Error("RECOVERY_CODE_INVALID_OR_USED");
  return { ...account, mfaRecoveryCodeHashes: storedHashes.filter((value) => value !== target),
    lastRecoveryCodeUsedAt: now, lastSecurityAuditEventId: context.auditEventId };
}

export function rotateMfaRecoveryCodes(account, actor, command, context = {}) {
  [account, actor] = owner(account, actor);
  command = snapshotPlainDataRecord(command, "mfa_recovery_rotation_command");
  context = snapshotPlainDataRecord(context, "security_context");
  const now = validNow(context); audit(context); stepUp(context, now);
  if (account.mfaEnabled !== true) throw new Error("MFA_NOT_ENABLED");
  if (context.mfaProofVerified !== true) throw new Error("MFA_PROOF_REQUIRED");
  const currentHashes = existingRecoveryHashes(account);
  const hashes = recoveryHashes(command.recoveryCodeHashes);
  if (hashes.some((hash) => currentHashes.includes(hash))) throw new Error("RECOVERY_CODE_REUSE_NOT_ALLOWED");
  return { ...account, mfaRecoveryCodeHashes: hashes, recoveryCodesRotatedAt: now,
    sessionVersion: sessionVersion(account), lastSecurityAuditEventId: context.auditEventId };
}

export function disableMfa(account, actor, command, context = {}) {
  [account, actor] = owner(account, actor);
  command = snapshotPlainDataRecord(command, "mfa_disable_command");
  context = snapshotPlainDataRecord(context, "security_context");
  const now = validNow(context); audit(context); stepUp(context, now);
  if (account.mfaEnabled !== true) throw new Error("MFA_NOT_ENABLED");
  if (context.alternateFactorVerified !== true) throw new Error("ALTERNATE_FACTOR_REQUIRED");
  text(command.reasonCode, "reason_code");
  return { ...account, mfaEnabled: false, mfaSecretEncrypted: undefined,
    mfaPendingSecretEncrypted: undefined, mfaPendingSecretExpiresAt: undefined,
    mfaRecoveryCodeHashes: [], mfaDisabledAt: now, mfaDisableReasonCode: command.reasonCode,
    sessionVersion: sessionVersion(account), lastSecurityAuditEventId: context.auditEventId };
}

export function recordPasswordChange(account, actor, context = {}) {
  [account, actor] = owner(account, actor);
  context = snapshotPlainDataRecord(context, "security_context");
  const now = validNow(context); audit(context); stepUp(context, now);
  if (context.passwordHashUpdated !== true) throw new Error("PASSWORD_HASH_UPDATE_REQUIRED");
  return { ...account, passwordChangedAt: now, sessionVersion: sessionVersion(account),
    lastSecurityAuditEventId: context.auditEventId };
}
