import test from "node:test";
import assert from "node:assert/strict";
import {
  getDeveloperOAuthTokenPolicy,
  hashDeveloperOAuthToken,
  isDeveloperOAuthTokenHash,
  mintDeveloperOAuthTokenPair,
} from "./developerOAuthTokenCredentialPolicy.mjs";

const input = (overrides = {}) => ({
  tenantId: "tenant-a",
  clientId: "application-123",
  scopes: ["events:read:public", "profile:read:public"],
  nowSeconds: 1_800_000_000,
  ...overrides,
});

test("mints opaque high-entropy access and refresh credentials with hash-only persistence metadata", () => {
  const result = mintDeveloperOAuthTokenPair(input());
  assert.match(result.tokenResponse.access_token, /^ammb_at_[A-Za-z0-9_-]{43}$/);
  assert.match(result.tokenResponse.refresh_token, /^ammb_rt_[A-Za-z0-9_-]{64}$/);
  assert.equal(result.tokenResponse.token_type, "Bearer");
  assert.equal(result.tokenResponse.expires_in, 900);
  assert.equal(result.tokenResponse.scope, "events:read:public profile:read:public");
  assert.equal(isDeveloperOAuthTokenHash(result.persistence.accessTokenHash), true);
  assert.equal(isDeveloperOAuthTokenHash(result.persistence.refreshTokenHash), true);
  assert.notEqual(result.persistence.accessTokenHash, result.persistence.refreshTokenHash);
  assert.equal(Object.hasOwn(result.persistence, "accessToken"), false);
  assert.equal(Object.hasOwn(result.persistence, "refreshToken"), false);
  assert.equal(result.persistence.accessExpiresAtSeconds, 1_800_000_900);
  assert.equal(result.persistence.refreshExpiresAtSeconds, 1_802_592_000);
  assert.equal(result.persistence.rotationCounter, 0);
});

test("mints distinct credentials for separate grants and freezes result boundaries", () => {
  const first = mintDeveloperOAuthTokenPair(input());
  const second = mintDeveloperOAuthTokenPair(input());
  assert.notEqual(first.tokenResponse.access_token, second.tokenResponse.access_token);
  assert.notEqual(first.tokenResponse.refresh_token, second.tokenResponse.refresh_token);
  assert.notEqual(first.persistence.familyId, second.persistence.familyId);
  assert.equal(Object.isFrozen(first.tokenResponse), true);
  assert.equal(Object.isFrozen(first.persistence), true);
});

test("rejects unknown or malformed scopes, identifiers, timestamps and TTL overrides", () => {
  assert.throws(() => mintDeveloperOAuthTokenPair(input({ scopes: ["admin:*"] })), /SCOPES_INVALID/);
  assert.throws(() => mintDeveloperOAuthTokenPair(input({ scopes: ["events:read:public", "events:read:public"] })), /SCOPES_INVALID/);
  assert.throws(() => mintDeveloperOAuthTokenPair(input({ tenantId: "../tenant" })), /INPUT_INVALID/);
  assert.throws(() => mintDeveloperOAuthTokenPair(input({ nowSeconds: -1 })), /INPUT_INVALID/);
  assert.throws(() => mintDeveloperOAuthTokenPair(input({ accessTtlSeconds: 901 })), /TTL_INVALID/);
  assert.throws(() => mintDeveloperOAuthTokenPair(input({ refreshTtlSeconds: 0 })), /TTL_INVALID/);
  assert.throws(() => mintDeveloperOAuthTokenPair(input({ extra: true })), /INPUT_INVALID/);
});

test("rejects accessor properties without invoking getters", () => {
  const hostile = input();
  let reads = 0;
  Object.defineProperty(hostile, "clientId", {
    enumerable: true, get() { reads += 1; return "application-123"; },
  });
  assert.throws(() => mintDeveloperOAuthTokenPair(hostile), /INPUT_INVALID/);
  assert.equal(reads, 0);
});

test("policy makes raw-token storage, rotation and reuse-detection boundaries explicit", () => {
  const policy = getDeveloperOAuthTokenPolicy();
  assert.equal(policy.rawTokenPersistenceAllowed, false);
  assert.equal(policy.refreshRotationRequired, true);
  assert.equal(policy.reuseDetectionRequired, true);
  assert.equal(policy.jwtSigningEnabled, false);
});

test("hashes raw access and refresh tokens with distinct domain-separated token formats", () => {
  const access = "ammb_at_" + "A".repeat(43);
  const refresh = "ammb_rt_" + "B".repeat(64);
  const accessHash = hashDeveloperOAuthToken("access", access);
  const refreshHash = hashDeveloperOAuthToken("refresh", refresh);
  assert.match(accessHash, /^[a-f0-9]{64}$/);
  assert.match(refreshHash, /^[a-f0-9]{64}$/);
  assert.notEqual(accessHash, refreshHash);
  assert.equal(isDeveloperOAuthTokenHash(refreshHash), true);
  assert.throws(() => hashDeveloperOAuthToken("refresh", access), /OAUTH_TOKEN_HASH_INPUT_INVALID/);
  assert.throws(() => hashDeveloperOAuthToken("access", "raw-token"), /OAUTH_TOKEN_HASH_INPUT_INVALID/);
});
