import test from "node:test";
import assert from "node:assert/strict";
import { revokeAccountSessions, completeMfaEnrollment, consumeMfaRecoveryCode, rotateMfaRecoveryCodes, disableMfa, recordPasswordChange } from "./accountSecurityLifecycle.mjs";
const now = "2026-12-20T12:00:00.000Z";
const context = { now, auditEventId: "audit-1", stepUpVerified: true, stepUpVerifiedAt: "2026-12-20T11:55:00.000Z" };
const owner = { id: "account-1", tenantId: "tenant-1", role: "member" };
const base = () => ({ id: "account-1", tenantId: "tenant-1", active: true, sessionVersion: 4, mfaEnabled: false, mfaRecoveryCodeHashes: [], mfaPendingSecretEncrypted: "kms:pending-ciphertext", mfaPendingSecretExpiresAt: "2026-12-20T12:10:00.000Z" });
const hashes = (start = 1) => Array.from({ length: 8 }, (_, i) => (start + i).toString(16).padStart(64, "0"));
test("session revocation increments sessionVersion and requires recent step-up", () => {
  const revoked = revokeAccountSessions(base(), owner, { reasonCode: "PASSWORD_RESET" }, context);
  assert.equal(revoked.sessionVersion, 5);
  assert.equal(revoked.sessionsRevokedAt, now);
  assert.throws(() => revokeAccountSessions(base(), owner, { reasonCode: "RESET" }, { ...context, stepUpVerified: false }), /STEP_UP_AUTH_REQUIRED/);
  assert.throws(() => revokeAccountSessions(base(), { ...owner, tenantId: "tenant-2" }, { reasonCode: "RESET" }, context), /TENANT_SCOPE_MISMATCH/);
  const admin = { id: "security-1", tenantId: "tenant-1", role: "security_admin" };
  assert.throws(() => revokeAccountSessions(base(), admin, { reasonCode: "ADMIN_RESET" }, context), /SESSION_ADMIN_AUTH_REQUIRED/);
  const adminRevoked = revokeAccountSessions(base(), admin, { reasonCode: "ADMIN_RESET" }, { ...context, adminAuthorizationVerified: true });
  assert.equal(adminRevoked.sessionVersion, 5);
});
test("MFA enrollment requires verified pending secret, encrypted secret and unique recovery hashes", () => {
  const enrolled = completeMfaEnrollment(base(), owner, { mfaSecretEncrypted: "kms:ciphertext-ref", recoveryCodeHashes: hashes() }, { ...context, pendingSecretVerified: true, encryptedSecretVerified: true });
  assert.equal(enrolled.mfaEnabled, true);
  assert.equal(enrolled.sessionVersion, 5);
  assert.equal(enrolled.mfaRecoveryCodeHashes.length, 8);
  assert.throws(() => completeMfaEnrollment(base(), owner, { mfaSecretEncrypted: "x", recoveryCodeHashes: hashes() }, context), /MFA_ENROLLMENT_PROOF_REQUIRED/);
  assert.throws(() => completeMfaEnrollment({ ...base(), mfaPendingSecretExpiresAt: "2026-12-20T11:59:00.000Z" }, owner, { mfaSecretEncrypted: "x", recoveryCodeHashes: hashes() }, { ...context, pendingSecretVerified: true, encryptedSecretVerified: true }), /MFA_PENDING_SECRET_EXPIRED/);
  assert.throws(() => completeMfaEnrollment(base(), owner, { mfaSecretEncrypted: "x", recoveryCodeHashes: [...hashes().slice(1), hashes()[1]] }, { ...context, pendingSecretVerified: true, encryptedSecretVerified: true }), /INVALID_RECOVERY_CODE_HASHES/);
});
test("recovery codes are single-use and only the account owner can consume them", () => {
  const account = { ...base(), mfaEnabled: true, mfaRecoveryCodeHashes: hashes() };
  const consumed = consumeMfaRecoveryCode(account, owner, { recoveryCodeHash: hashes()[0] }, context);
  assert.equal(consumed.mfaRecoveryCodeHashes.length, 7);
  assert.throws(() => consumeMfaRecoveryCode(consumed, owner, { recoveryCodeHash: hashes()[0] }, context), /RECOVERY_CODE_INVALID_OR_USED/);
  assert.throws(() => consumeMfaRecoveryCode(account, { ...owner, id: "other" }, { recoveryCodeHash: hashes()[0] }, context), /ACCOUNT_OWNER_REQUIRED/);
});
test("recovery code rotation requires recent step-up and verified MFA proof", () => {
  const account = { ...base(), mfaEnabled: true, mfaRecoveryCodeHashes: hashes() };
  const rotated = rotateMfaRecoveryCodes(account, owner, { recoveryCodeHashes: hashes(100) }, { ...context, mfaProofVerified: true });
  assert.equal(rotated.sessionVersion, 5);
  assert.throws(() => rotateMfaRecoveryCodes(account, owner, { recoveryCodeHashes: hashes() }, { ...context, mfaProofVerified: true }), /RECOVERY_CODE_REUSE_NOT_ALLOWED/);
  assert.throws(() => rotateMfaRecoveryCodes(account, owner, { recoveryCodeHashes: hashes(100) }, context), /MFA_PROOF_REQUIRED/);
});
test("MFA disable and password change revoke existing sessions", () => {
  const mfa = { ...base(), mfaEnabled: true, mfaSecretEncrypted: "kms:secret", mfaRecoveryCodeHashes: hashes() };
  const disabled = disableMfa(mfa, owner, { reasonCode: "MEMBER_REQUEST" }, { ...context, alternateFactorVerified: true });
  assert.equal(disabled.mfaEnabled, false);
  assert.equal(disabled.mfaRecoveryCodeHashes.length, 0);
  assert.equal(disabled.sessionVersion, 5);
  assert.throws(() => disableMfa(mfa, owner, { reasonCode: "x" }, context), /ALTERNATE_FACTOR_REQUIRED/);
  const changed = recordPasswordChange(base(), owner, { ...context, passwordHashUpdated: true });
  assert.equal(changed.sessionVersion, 5);
  assert.throws(() => recordPasswordChange(base(), owner, context), /PASSWORD_HASH_UPDATE_REQUIRED/);
});
test("step-up expires after ten minutes and missing audit fails closed", () => {
  assert.throws(() => recordPasswordChange(base(), owner, { ...context, stepUpVerifiedAt: "2026-12-20T11:40:00.000Z", passwordHashUpdated: true }), /STEP_UP_AUTH_EXPIRED/);
  assert.throws(() => recordPasswordChange(base(), owner, { ...context, auditEventId: undefined, passwordHashUpdated: true }), /INVALID_AUDIT_EVENT_ID/);
});
test("security timestamps reject objects and boxed strings without invoking coercion hooks", () => {
  let calls = 0;
  const hostile = Object.defineProperty({}, "toString", { enumerable: true, get() { calls += 1; return () => { calls += 1; return now; }; } });
  assert.throws(() => recordPasswordChange(base(), owner, { ...context, now: hostile, passwordHashUpdated: true }), /INVALID_NOW/);
  assert.throws(() => recordPasswordChange(base(), owner, { ...context, now: new String(now), passwordHashUpdated: true }), /INVALID_NOW/);
  assert.throws(() => recordPasswordChange(base(), owner, { ...context, stepUpVerifiedAt: hostile, passwordHashUpdated: true }), /STEP_UP_AUTH_EXPIRED/);
  assert.equal(calls, 0);
});
test("account security rejects accessor-backed records before invoking getters", () => {
  let calls = 0;
  const account = base();
  Object.defineProperty(account, "sessionVersion", { enumerable: true, get() { calls += 1; return 4; } });
  assert.throws(() => revokeAccountSessions(account, owner, { reasonCode: "RESET" }, context), /ACCESSOR_ACCOUNT_REJECTED/);
  const command = Object.defineProperty({ reasonCode: "RESET" }, "reasonCode", { enumerable: true, get() { calls += 1; return "RESET"; } });
  assert.throws(() => revokeAccountSessions(base(), owner, command, context), /ACCESSOR_SESSION_REVOCATION_COMMAND_REJECTED/);
  assert.equal(calls, 0);
});
test("recovery hash arrays reject holes and accessor elements", () => {
  const sparse = hashes();
  delete sparse[3];
  assert.throws(() => completeMfaEnrollment(base(), owner, { mfaSecretEncrypted: "kms:ciphertext-ref", recoveryCodeHashes: sparse }, { ...context, pendingSecretVerified: true, encryptedSecretVerified: true }), /INVALID_RECOVERY_CODE_HASHES/);
  const hostile = hashes();
  Object.defineProperty(hostile, "0", { enumerable: true, get() { throw new Error("getter must not run"); } });
  assert.throws(() => completeMfaEnrollment(base(), owner, { mfaSecretEncrypted: "kms:ciphertext-ref", recoveryCodeHashes: hostile }, { ...context, pendingSecretVerified: true, encryptedSecretVerified: true }), /INVALID_RECOVERY_CODE_HASHES/);
});


test("account security mutations require explicit canonical caller time and snapshot trust-boundary inputs", () => {
  assert.throws(() => recordPasswordChange(base(), owner, { ...context, now: undefined, passwordHashUpdated: true }), /ACCOUNT_SECURITY_NOW_REQUIRED/);
  assert.throws(() => recordPasswordChange(base(), owner, { ...context, now: "2026-12-20T12:00:00Z", passwordHashUpdated: true }), /INVALID_NOW/);
  let calls = 0;
  const hostileActor = Object.defineProperty({ ...owner }, "tenantId", { enumerable: true, get() { calls += 1; return owner.tenantId; } });
  assert.throws(() => recordPasswordChange(base(), hostileActor, { ...context, passwordHashUpdated: true }), /ACCESSOR_ACTOR_REJECTED/);
  assert.equal(calls, 0);
});


test("step-up verification timestamps require canonical UTC ISO representation", () => {
  for (const stepUpVerifiedAt of [
    "2026-02-30T11:55:00.000Z",
    "2026-12-20T11:55:00Z",
    "2026-12-20T12:55:00.000+01:00",
    "12/20/2026 11:55:00",
  ]) {
    assert.throws(
      () => recordPasswordChange(base(), owner, {
        ...context, stepUpVerifiedAt, passwordHashUpdated: true,
      }),
      /STEP_UP_AUTH_EXPIRED/,
    );
  }
});


test("pending MFA secret expiry requires canonical UTC ISO representation", () => {
  for (const mfaPendingSecretExpiresAt of [
    "2026-02-30T12:10:00.000Z",
    "2026-12-20T12:10:00Z",
    "2026-12-20T13:10:00.000+01:00",
  ]) {
    assert.throws(
      () => completeMfaEnrollment(
        { ...base(), mfaPendingSecretExpiresAt }, owner,
        { mfaSecretEncrypted: "kms:ciphertext-ref", recoveryCodeHashes: hashes() },
        { ...context, pendingSecretVerified: true, encryptedSecretVerified: true },
      ),
      /MFA_PENDING_SECRET_EXPIRED/,
    );
  }
});
