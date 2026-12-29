import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { assertAuthorizationCodeRedemption } from "./developerAuthorizationCodePolicy.mjs";

const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
const challenge = createHash("sha256").update(verifier, "ascii").digest("base64url");
const record = (overrides = {}) => ({
  authorizationCodeId: "code-1",
  clientId: "app-1",
  tenantId: "tenant-1",
  redirectUri: "https://partner.example/callback",
  codeChallenge: challenge,
  codeChallengeMethod: "S256",
  scopes: ["events:read:public", "chapters:read:public"],
  expiresAt: "2026-12-29T19:00:00.000Z",
  consumedAt: null,
  status: "issued",
  version: 3,
  ...overrides,
});
const request = (overrides = {}) => ({
  clientId: "app-1",
  tenantId: "tenant-1",
  redirectUri: "https://partner.example/callback",
  codeVerifier: verifier,
  now: "2026-12-29T18:00:00.000Z",
  ...overrides,
});

test("accepts valid, unexpired S256 redemption as an unconsumed candidate", () => {
  const result = assertAuthorizationCodeRedemption(record(), request());
  assert.equal(result.authorizationCodeId, "code-1");
  assert.deepEqual(result.scopes, ["events:read:public", "chapters:read:public"]);
  assert.equal(result.atomicConsumptionRequired, true);
  assert.equal(result.codeConsumed, false);
  assert.equal(result.tokensIssued, false);
  assert.equal(result.version, 3);
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.consumeCondition), true);
});

test("binds redemption to exact client, tenant and redirect URI", () => {
  assert.throws(() => assertAuthorizationCodeRedemption(record(), request({ clientId: "other-app" })), /CLIENT_MISMATCH/);
  assert.throws(() => assertAuthorizationCodeRedemption(record(), request({ tenantId: "tenant-2" })), /TENANT_MISMATCH/);
  assert.throws(() => assertAuthorizationCodeRedemption(record(), request({ redirectUri: "https://evil.example/callback" })), /REDIRECT_URI_MISMATCH/);
});

test("rejects expired, consumed and invalid-state codes", () => {
  assert.throws(() => assertAuthorizationCodeRedemption(record(), request({ now: "2026-12-29T19:00:00.000Z" })), /CODE_EXPIRED/);
  assert.throws(() => assertAuthorizationCodeRedemption(record({ consumedAt: "2026-12-29T17:00:00.000Z" }), request()), /ALREADY_CONSUMED_OR_INVALID/);
  assert.throws(() => assertAuthorizationCodeRedemption(record({ status: "revoked" }), request()), /ALREADY_CONSUMED_OR_INVALID/);
});

test("rejects incorrect PKCE verifier and non-S256 records", () => {
  assert.throws(() => assertAuthorizationCodeRedemption(record(), request({ codeVerifier: "x".repeat(43) })), /PKCE_VERIFICATION_FAILED/);
  assert.throws(() => assertAuthorizationCodeRedemption(record({ codeChallengeMethod: "plain" }), request()), /PKCE_VERIFICATION_FAILED/);
});

test("rejects malformed dates, duplicate scopes and malformed identifiers", () => {
  assert.throws(() => assertAuthorizationCodeRedemption(record({ expiresAt: "tomorrow" }), request()), /EXPIRY_INVALID/);
  assert.throws(() => assertAuthorizationCodeRedemption(record({ scopes: ["events:read:public", "events:read:public"] }), request()), /SCOPES_INVALID/);
  assert.throws(() => assertAuthorizationCodeRedemption(record({ scopes: ["admin:write:all"] }), request()), /SCOPES_INVALID/);
  assert.throws(() => assertAuthorizationCodeRedemption(record({ clientId: "bad id" }), request()), /RECORD_ID_INVALID/);
});

test("rejects hostile proxy and accessor-backed records without invoking getters", () => {
  const hostile = new Proxy(record(), { ownKeys() { throw new Error("hostile ownKeys"); } });
  assert.throws(() => assertAuthorizationCodeRedemption(hostile, request()), /RECORD_INVALID/);
  let getterCalls = 0;
  const accessor = record();
  Object.defineProperty(accessor, "tenantId", { enumerable: true, get() { getterCalls += 1; return "tenant-1"; } });
  assert.throws(() => assertAuthorizationCodeRedemption(accessor, request()), /RECORD_INVALID/);
  assert.equal(getterCalls, 0);
});
