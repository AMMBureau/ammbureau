import { verifyPkceCodeVerifier } from "./developerOAuthPkcePolicy.mjs";

const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const RECORD_KEYS = ["authorizationCodeId", "clientId", "tenantId", "redirectUri", "codeChallenge", "codeChallengeMethod", "scopes", "expiresAt", "consumedAt", "status", "version"];
const REQUEST_KEYS = ["clientId", "tenantId", "redirectUri", "codeVerifier", "now"];
const VERIFIED_REDEMPTIONS = new WeakSet();
const ALLOWED_SCOPES = new Set([
  "profile:read:public",
  "chapters:read:public",
  "events:read:public",
  "commerce:orders:read",
  "commerce:orders:write",
  "commerce:refunds:create",
  "webhooks:manage",
  "developer:usage:read",
]);

function snapshotRecord(value, keys, errorCode) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError(errorCode);
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new TypeError(errorCode);
    const ownKeys = Reflect.ownKeys(value);
    if (ownKeys.length !== keys.length || ownKeys.some(key => typeof key !== "string" || !keys.includes(key))) {
      throw new TypeError(errorCode);
    }
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError(errorCode);
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    throw new TypeError(errorCode);
  }
}

function snapshotScopes(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new TypeError("OAUTH_CODE_SCOPES_INVALID");
    const descriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !Number.isSafeInteger(descriptor.value) ||
        descriptor.value < 1 || descriptor.value > 8) throw new TypeError("OAUTH_CODE_SCOPES_INVALID");
    const length = descriptor.value;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1 || keys.some(key => key !== "length" &&
        (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) {
      throw new TypeError("OAUTH_CODE_SCOPES_INVALID");
    }
    const result = [];
    for (let i = 0; i < length; i += 1) {
      const item = Object.getOwnPropertyDescriptor(value, String(i));
      if (!item || !Object.hasOwn(item, "value") || !item.enumerable ||
          typeof item.value !== "string" || !ALLOWED_SCOPES.has(item.value) ||
          result.includes(item.value)) throw new TypeError("OAUTH_CODE_SCOPES_INVALID");
      result.push(item.value);
    }
    return Object.freeze(result);
  } catch {
    throw new TypeError("OAUTH_CODE_SCOPES_INVALID");
  }
}

function validDate(value, code) {
  if (typeof value !== "string") throw new TypeError(code);
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== value) throw new TypeError(code);
  return timestamp;
}

/**
 * Validates a stored authorization-code record and an untrusted redemption request.
 * This is a pure guard only. The caller MUST atomically consume the persisted code
 * with a conditional update (status=issued AND consumedAt=null AND expiresAt>now)
 * before issuing tokens. This function never consumes a code or issues credentials.
 */
export function assertAuthorizationCodeRedemption(recordInput, requestInput) {
  const record = snapshotRecord(recordInput, RECORD_KEYS, "OAUTH_CODE_RECORD_INVALID");
  const request = snapshotRecord(requestInput, REQUEST_KEYS, "OAUTH_CODE_REQUEST_INVALID");
  for (const key of ["authorizationCodeId", "clientId", "tenantId"]) {
    if (typeof record[key] !== "string" || !ID.test(record[key])) throw new TypeError("OAUTH_CODE_RECORD_ID_INVALID");
  }
  for (const key of ["clientId", "tenantId"]) {
    if (typeof request[key] !== "string" || !ID.test(request[key])) throw new TypeError("OAUTH_CODE_REQUEST_ID_INVALID");
  }
  if (typeof record.redirectUri !== "string" || record.redirectUri.length < 1 || record.redirectUri.length > 2048 ||
      typeof request.redirectUri !== "string" || request.redirectUri !== record.redirectUri) {
    throw new Error("OAUTH_CODE_REDIRECT_URI_MISMATCH");
  }
  if (record.clientId !== request.clientId) throw new Error("OAUTH_CODE_CLIENT_MISMATCH");
  if (record.tenantId !== request.tenantId) throw new Error("OAUTH_CODE_TENANT_MISMATCH");
  if (record.status !== "issued" || record.consumedAt !== null) throw new Error("OAUTH_CODE_ALREADY_CONSUMED_OR_INVALID");
  if (!Number.isSafeInteger(record.version) || record.version < 0) throw new TypeError("OAUTH_CODE_VERSION_INVALID");
  if (record.codeChallengeMethod !== "S256" ||
      !verifyPkceCodeVerifier(request.codeVerifier, record.codeChallenge)) {
    throw new Error("OAUTH_CODE_PKCE_VERIFICATION_FAILED");
  }
  const expiresAt = validDate(record.expiresAt, "OAUTH_CODE_EXPIRY_INVALID");
  const now = validDate(request.now, "OAUTH_CODE_NOW_INVALID");
  if (now >= expiresAt) throw new Error("OAUTH_CODE_EXPIRED");
  const scopes = snapshotScopes(record.scopes);
  const candidate = Object.freeze({
    authorizationCodeId: record.authorizationCodeId,
    clientId: record.clientId,
    tenantId: record.tenantId,
    redirectUri: record.redirectUri,
    scopes,
    expiresAt: record.expiresAt,
    version: record.version,
    consumeCondition: Object.freeze({
      status: "issued",
      consumedAt: null,
      expiresAt: record.expiresAt,
    }),
    atomicConsumptionRequired: true,
    codeConsumed: false,
    tokensIssued: false,
  });
  VERIFIED_REDEMPTIONS.add(candidate);
  return candidate;
}

export function isAuthorizationCodeRedemptionCandidate(value) {
  return Boolean(value && typeof value === "object" && VERIFIED_REDEMPTIONS.has(value));
}
