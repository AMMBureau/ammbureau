const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const HASH = /^[a-f0-9]{64}$/;
const ALLOWED_SCOPES = new Set([
  "profile:read:public", "chapters:read:public", "events:read:public",
  "commerce:orders:read", "commerce:orders:write", "commerce:refunds:create",
  "webhooks:manage", "developer:usage:read",
]);

function snapshot(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(k => typeof k !== "string" || !allowed.includes(k)) ||
        required.some(k => !keys.includes(k))) throw new Error();
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}

function validScopes(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new Error();
    const length = Object.getOwnPropertyDescriptor(value, "length")?.value;
    if (!Number.isSafeInteger(length) || length < 1 || length > 8) throw new Error();
    if (Reflect.ownKeys(value).length !== length + 1) throw new Error();
    const scopes = [];
    for (let i = 0; i < length; i += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(i));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable ||
          typeof descriptor.value !== "string" || !ALLOWED_SCOPES.has(descriptor.value) ||
          scopes.includes(descriptor.value)) throw new Error();
      scopes.push(descriptor.value);
    }
    return Object.freeze(scopes.sort());
  } catch {
    throw new TypeError("OAUTH_REFRESH_SCOPES_INVALID");
  }
}

/**
 * Evaluate a previously hash-matched refresh-token record. A consumed token
 * presented again is a reuse signal and requires family-wide revocation.
 * This pure policy performs no lookup, token minting, persistence or revocation.
 */
export function evaluateDeveloperOAuthRefreshRotation(input) {
  const args = snapshot(input, [
    "tenantId", "clientId", "presentedTokenHash", "nowSeconds", "record",
  ], ["tenantId", "clientId", "presentedTokenHash", "nowSeconds", "record"],
  "OAUTH_REFRESH_INPUT_INVALID");
  if (typeof args.tenantId !== "string" || !ID.test(args.tenantId) ||
      typeof args.clientId !== "string" || !ID.test(args.clientId) ||
      typeof args.presentedTokenHash !== "string" || !HASH.test(args.presentedTokenHash) ||
      !Number.isSafeInteger(args.nowSeconds) || args.nowSeconds < 0) {
    throw new TypeError("OAUTH_REFRESH_INPUT_INVALID");
  }
  const record = snapshot(args.record, [
    "tenantId", "clientId", "familyId", "tokenHash", "scopes",
    "issuedAtSeconds", "expiresAtSeconds", "consumedAtSeconds",
    "revokedAtSeconds", "rotationCounter", "status",
  ], [
    "tenantId", "clientId", "familyId", "tokenHash", "scopes",
    "issuedAtSeconds", "expiresAtSeconds", "consumedAtSeconds",
    "revokedAtSeconds", "rotationCounter", "status",
  ], "OAUTH_REFRESH_RECORD_INVALID");
  if (typeof record.tenantId !== "string" || !ID.test(record.tenantId) ||
      typeof record.clientId !== "string" || !ID.test(record.clientId) ||
      typeof record.familyId !== "string" || !ID.test(record.familyId) ||
      typeof record.tokenHash !== "string" || !HASH.test(record.tokenHash) ||
      !Number.isSafeInteger(record.issuedAtSeconds) || record.issuedAtSeconds < 0 ||
      !Number.isSafeInteger(record.expiresAtSeconds) || record.expiresAtSeconds <= record.issuedAtSeconds ||
      !Number.isSafeInteger(record.rotationCounter) || record.rotationCounter < 0 ||
      !["active", "consumed", "revoked"].includes(record.status) ||
      (record.consumedAtSeconds !== null &&
        (!Number.isSafeInteger(record.consumedAtSeconds) || record.consumedAtSeconds < record.issuedAtSeconds)) ||
      (record.revokedAtSeconds !== null &&
        (!Number.isSafeInteger(record.revokedAtSeconds) || record.revokedAtSeconds < record.issuedAtSeconds))) {
    throw new TypeError("OAUTH_REFRESH_RECORD_INVALID");
  }
  if ((record.status === "active" && (record.consumedAtSeconds !== null || record.revokedAtSeconds !== null)) ||
      (record.status === "consumed" && (record.consumedAtSeconds === null || record.revokedAtSeconds !== null)) ||
      (record.status === "revoked" && record.revokedAtSeconds === null)) {
    throw new TypeError("OAUTH_REFRESH_RECORD_INVALID");
  }
  const scopes = validScopes(record.scopes);
  const reject = (reason, extra = {}) => Object.freeze({
    decision: "reject",
    reason,
    familyRevocationRequired: false,
    rotationRequired: false,
    ...extra,
  });
  if (record.tenantId !== args.tenantId || record.clientId !== args.clientId) {
    return reject("tenant_or_client_binding_mismatch");
  }
  if (record.tokenHash !== args.presentedTokenHash) {
    return reject("token_hash_mismatch");
  }
  if (record.consumedAtSeconds !== null) {
    return Object.freeze({
      decision: "revoke_family",
      reason: "refresh_token_reuse_detected",
      familyId: record.familyId,
      familyRevocationRequired: true,
      rotationRequired: false,
      reuseDetectedAtSeconds: args.nowSeconds,
    });
  }
  if (record.revokedAtSeconds !== null) return reject("refresh_token_revoked");
  if (record.expiresAtSeconds <= args.nowSeconds) return reject("refresh_token_expired");
  if (args.nowSeconds < record.issuedAtSeconds) return reject("refresh_token_not_yet_valid");
  if (record.rotationCounter >= 1000000) return reject("rotation_limit_exceeded");
  return Object.freeze({
    decision: "rotate",
    reason: "active_refresh_token",
    tenantId: record.tenantId,
    clientId: record.clientId,
    familyId: record.familyId,
    scopes,
    expectedTokenHash: record.tokenHash,
    expectedRotationCounter: record.rotationCounter,
    nextRotationCounter: record.rotationCounter + 1,
    expectedConsumedAtSeconds: null,
    familyRevocationRequired: false,
    rotationRequired: true,
    persistenceMustBeAtomic: true,
    accessTokenMustBeNew: true,
    refreshTokenMustBeNew: true,
  });
}

export function getDeveloperOAuthRefreshRotationPolicy() {
  return Object.freeze({
    oneTimeRefreshTokenUse: true,
    atomicCompareAndSwapRequired: true,
    reuseDetection: "revoke_entire_token_family",
    tenantAndClientBindingRequired: true,
    scopeEscalationAllowed: false,
    rawRefreshTokenPersistenceAllowed: false,
    familyRevocationMustBeAtomic: true,
    replayAndRotationRaceTestsRequired: true,
  });
}
