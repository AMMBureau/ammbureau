import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateDeveloperOAuthRefreshRotation,
  getDeveloperOAuthRefreshRotationPolicy,
} from "./developerOAuthRefreshRotationPolicy.mjs";

const record = (overrides = {}) => ({
  tenantId: "tenant-a",
  clientId: "client-a",
  familyId: "family-a",
  tokenHash: "a".repeat(64),
  scopes: ["profile:read:public", "events:read:public"],
  issuedAtSeconds: 1000,
  expiresAtSeconds: 2000,
  consumedAtSeconds: null,
  revokedAtSeconds: null,
  rotationCounter: 0,\n  status: "active",
  ...overrides,
});
const input = (overrides = {}) => ({
  tenantId: "tenant-a",
  clientId: "client-a",
  presentedTokenHash: "a".repeat(64),
  nowSeconds: 1200,
  record: record(),
  ...overrides,
});

test("permits only a tenant/client-bound, active, unexpired token to rotate with a CAS contract", () => {
  const result = evaluateDeveloperOAuthRefreshRotation(input());
  assert.equal(result.decision, "rotate");
  assert.equal(result.familyId, "family-a");
  assert.deepEqual(result.scopes, ["events:read:public", "profile:read:public"]);
  assert.equal(result.expectedRotationCounter, 0);
  assert.equal(result.nextRotationCounter, 1);
  assert.equal(result.expectedConsumedAtSeconds, null);
  assert.equal(result.persistenceMustBeAtomic, true);
  assert.equal(result.accessTokenMustBeNew, true);
  assert.equal(result.refreshTokenMustBeNew, true);
  assert.equal(result.familyRevocationRequired, false);
});

test("detects reuse of an already consumed matching refresh token and requires family revocation", () => {
  const result = evaluateDeveloperOAuthRefreshRotation(input({
    record: record({ consumedAtSeconds: 1150, status: "consumed" }),
  }));
  assert.equal(result.decision, "revoke_family");
  assert.equal(result.reason, "refresh_token_reuse_detected");
  assert.equal(result.familyId, "family-a");
  assert.equal(result.familyRevocationRequired, true);
  assert.equal(result.rotationRequired, false);
});

test("rejects wrong tenant/client/hash, revoked, expired and not-yet-valid tokens without rotation", () => {
  assert.equal(evaluateDeveloperOAuthRefreshRotation(input({ tenantId: "tenant-b" })).decision, "reject");
  assert.equal(evaluateDeveloperOAuthRefreshRotation(input({ clientId: "client-b" })).decision, "reject");
  assert.equal(evaluateDeveloperOAuthRefreshRotation(input({ presentedTokenHash: "b".repeat(64) })).decision, "reject");
  assert.equal(evaluateDeveloperOAuthRefreshRotation(input({
    record: record({ revokedAtSeconds: 1100, status: "revoked" }),
  })).reason, "refresh_token_revoked");
  assert.equal(evaluateDeveloperOAuthRefreshRotation(input({
    nowSeconds: 2000,
  })).reason, "refresh_token_expired");
  assert.equal(evaluateDeveloperOAuthRefreshRotation(input({
    nowSeconds: 900,
  })).reason, "refresh_token_not_yet_valid");
});

test("rejects malformed records, scopes, hashes and accessor properties", () => {
  assert.throws(() => evaluateDeveloperOAuthRefreshRotation(input({
    record: record({ rotationCounter: -1 }),
  })), /RECORD_INVALID/);
  assert.throws(() => evaluateDeveloperOAuthRefreshRotation(input({
    record: record({ scopes: ["admin:*"] }),
  })), /SCOPES_INVALID/);
  assert.throws(() => evaluateDeveloperOAuthRefreshRotation(input({
    presentedTokenHash: "raw-token",
  })), /INPUT_INVALID/);
  const hostile = record();
  let reads = 0;
  Object.defineProperty(hostile, "tokenHash", {
    enumerable: true, get() { reads += 1; return "a".repeat(64); },
  });
  assert.throws(() => evaluateDeveloperOAuthRefreshRotation(input({ record: hostile })), /RECORD_INVALID/);
  assert.equal(reads, 0);
});

test("policy mandates atomic rotation and family-wide reuse revocation without storing raw tokens", () => {
  const policy = getDeveloperOAuthRefreshRotationPolicy();
  assert.equal(policy.oneTimeRefreshTokenUse, true);
  assert.equal(policy.atomicCompareAndSwapRequired, true);
  assert.equal(policy.reuseDetection, "revoke_entire_token_family");
  assert.equal(policy.rawRefreshTokenPersistenceAllowed, false);
  assert.equal(policy.scopeEscalationAllowed, false);
});

test("requires lifecycle status and timestamps to agree, while allowing consumed credentials to be family-revoked", () => {
  assert.throws(() => evaluateDeveloperOAuthRefreshRotation(input({
    record: record({ consumedAtSeconds: 1150 }),
  })), /RECORD_INVALID/);
  assert.throws(() => evaluateDeveloperOAuthRefreshRotation(input({
    record: record({ status: "consumed" }),
  })), /RECORD_INVALID/);
  assert.throws(() => evaluateDeveloperOAuthRefreshRotation(input({
    record: record({ status: "revoked", revokedAtSeconds: null }),
  })), /RECORD_INVALID/);
  const revokedConsumed = evaluateDeveloperOAuthRefreshRotation(input({
    record: record({ consumedAtSeconds: 1150, revokedAtSeconds: 1160, status: "revoked" }),
  }));
  assert.equal(revokedConsumed.decision, "revoke_family");
  assert.equal(revokedConsumed.familyRevocationRequired, true);
});
