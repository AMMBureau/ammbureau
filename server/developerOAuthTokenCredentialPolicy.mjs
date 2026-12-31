import { createHash, randomBytes } from "node:crypto";

const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const ALLOWED_SCOPES = new Set([
  "profile:read:public", "chapters:read:public", "events:read:public",
  "commerce:orders:read", "commerce:orders:write", "commerce:refunds:create",
  "webhooks:manage", "developer:usage:read",
]);
const ACCESS_TTL_SECONDS = 900;
const REFRESH_TTL_SECONDS = 30 * 24 * 60 * 60;
const MAX_SCOPES = 8;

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

function normalizeScopes(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new Error();
    const length = Object.getOwnPropertyDescriptor(value, "length")?.value;
    if (!Number.isSafeInteger(length) || length < 1 || length > MAX_SCOPES) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1) throw new Error();
    const scopes = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable ||
          typeof descriptor.value !== "string" || !ALLOWED_SCOPES.has(descriptor.value) ||
          scopes.includes(descriptor.value)) throw new Error();
      scopes.push(descriptor.value);
    }
    return Object.freeze(scopes.sort());
  } catch {
    throw new TypeError("OAUTH_TOKEN_SCOPES_INVALID");
  }
}

function tokenHash(kind, token) {
  return createHash("sha256")
    .update("AMMB-OAUTH-TOKEN-V1", "ascii")
    .update("\0", "ascii")
    .update(kind, "ascii")
    .update("\0", "ascii")
    .update(token, "ascii")
    .digest("hex");
}

/**
 * Create high-entropy opaque OAuth credentials and persistence-safe hashes.
 * Persist only hashes and metadata; return raw values once to the authenticated
 * token endpoint. This helper does not persist, sign JWTs, or authorize a grant.
 */
export function mintDeveloperOAuthTokenPair(input) {
  const args = snapshot(input, [
    "tenantId", "clientId", "scopes", "nowSeconds", "accessTtlSeconds",
    "refreshTtlSeconds",
  ], ["tenantId", "clientId", "scopes", "nowSeconds"], "OAUTH_TOKEN_MINT_INPUT_INVALID");
  if (typeof args.tenantId !== "string" || !ID.test(args.tenantId) ||
      typeof args.clientId !== "string" || !ID.test(args.clientId) ||
      !Number.isSafeInteger(args.nowSeconds) || args.nowSeconds < 0) {
    throw new TypeError("OAUTH_TOKEN_MINT_INPUT_INVALID");
  }
  const accessTtl = args.accessTtlSeconds === undefined ? ACCESS_TTL_SECONDS : args.accessTtlSeconds;
  const refreshTtl = args.refreshTtlSeconds === undefined ? REFRESH_TTL_SECONDS : args.refreshTtlSeconds;
  if (!Number.isSafeInteger(accessTtl) || accessTtl < 60 || accessTtl > ACCESS_TTL_SECONDS ||
      !Number.isSafeInteger(refreshTtl) || refreshTtl < 300 || refreshTtl > REFRESH_TTL_SECONDS) {
    throw new TypeError("OAUTH_TOKEN_TTL_INVALID");
  }
  const scopes = normalizeScopes(args.scopes);
  const accessToken = "ammb_at_" + randomBytes(32).toString("base64url");
  const refreshToken = "ammb_rt_" + randomBytes(48).toString("base64url");
  const familyId = randomBytes(16).toString("hex");
  const accessExpiresAtSeconds = args.nowSeconds + accessTtl;
  const refreshExpiresAtSeconds = args.nowSeconds + refreshTtl;
  if (!Number.isSafeInteger(accessExpiresAtSeconds) || !Number.isSafeInteger(refreshExpiresAtSeconds)) {
    throw new TypeError("OAUTH_TOKEN_EXPIRY_INVALID");
  }
  return Object.freeze({
    tokenResponse: Object.freeze({
      token_type: "Bearer",
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: accessTtl,
      scope: scopes.join(" "),
    }),
    persistence: Object.freeze({
      tenantId: args.tenantId,
      clientId: args.clientId,
      familyId,
      accessTokenHash: tokenHash("access", accessToken),
      refreshTokenHash: tokenHash("refresh", refreshToken),
      scopes,
      issuedAtSeconds: args.nowSeconds,
      accessExpiresAtSeconds,
      refreshExpiresAtSeconds,
      revokedAtSeconds: null,
      rotationCounter: 0,
    }),
  });
}

/** Hash a raw opaque token with the same domain separator used by token minting. */
export function hashDeveloperOAuthToken(kind, token) {
  const pattern = kind === "access"
    ? /^ammb_at_[A-Za-z0-9_-]{43}$/
    : kind === "refresh"
      ? /^ammb_rt_[A-Za-z0-9_-]{64}$/
      : null;
  if (!pattern || typeof token !== "string" || !pattern.test(token)) {
    throw new TypeError("OAUTH_TOKEN_HASH_INPUT_INVALID");
  }
  return tokenHash(kind, token);
}

/** Verify that a stored opaque token hash has the expected domain-separated shape. */
export function isDeveloperOAuthTokenHash(value) {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}

export function getDeveloperOAuthTokenPolicy() {
  return Object.freeze({
    tokenFormat: "opaque-random",
    accessTtlSeconds: ACCESS_TTL_SECONDS,
    refreshTtlSeconds: REFRESH_TTL_SECONDS,
    maximumScopes: MAX_SCOPES,
    rawTokenPersistenceAllowed: false,
    jwtSigningEnabled: false,
    refreshRotationRequired: true,
    reuseDetectionRequired: true,
  });
}
