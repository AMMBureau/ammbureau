import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { assertAuthorizationCodeRedemption } from "./developerAuthorizationCodePolicy.mjs";
import {
  buildAuthorizationCodeConsumption,
  assertSafeAuthorizationCodeConsumptionQuery,
} from "./developerAuthorizationCodeConsumptionPolicy.mjs";

const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
const challenge = createHash("sha256").update(verifier, "ascii").digest("base64url");
const tenantId = "abcdef0123456789abcdef01";
const record = () => ({
  authorizationCodeId: "0123456789abcdef01234567", clientId: "application-123",
  tenantId, redirectUri: "https://partner.example/callback", codeChallenge: challenge,
  codeChallengeMethod: "S256", scopes: ["events:read:public"],
  expiresAt: "2026-12-29T19:00:00.000Z", consumedAt: null, status: "issued", version: 3,
});
const candidate = () => assertAuthorizationCodeRedemption(record(), {
  clientId: "application-123", tenantId, redirectUri: "https://partner.example/callback",
  codeVerifier: verifier, now: "2026-12-29T18:00:00.000Z",
});
const input = () => ({ candidate: candidate(), codeHash: "a".repeat(64), now: new Date("2026-12-29T18:00:00.000Z") });

test("builds an exact versioned CAS only from a validated S256 redemption candidate", () => {
  const command = buildAuthorizationCodeConsumption(input(), tenantId);
  assert.equal(command.filter.status, "issued");
  assert.equal(command.filter.consumedAt, null);
  assert.equal(command.filter.version, 3);
  assert.equal(command.filter.tenantId, tenantId);
  assert.equal(command.filter.expiresAt.$gt.toISOString(), "2026-12-29T18:00:00.000Z");
  assert.deepEqual(command.update.$set, { status: "consumed", consumedAt: input().now });
  assert.deepEqual(command.update.$inc, { version: 1 });
  assert.equal(assertSafeAuthorizationCodeConsumptionQuery(command.filter, command.update), true);
  assert.equal(Object.isFrozen(command), true);
});

test("rejects stale, replayed, cross-tenant, wrong-client, wrong-redirect and expired predicates", () => {
  const command = buildAuthorizationCodeConsumption(input(), tenantId);
  const mutations = [
    ["tenantId", "not-an-object-id"], ["clientId", ""],
    ["redirectUri", ""], ["codeHash", "plaintext"],
    ["status", "consumed"], ["consumedAt", new Date()], ["version", 2],
  ];
  for (const [field, value] of mutations) {
    const filter = { ...command.filter, [field]: value };
    assert.throws(() => assertSafeAuthorizationCodeConsumptionQuery(filter, command.update), /QUERY_FORBIDDEN/);
  }
  assert.throws(() => assertAuthorizationCodeRedemption(record(), { clientId: "other-client", tenantId, redirectUri: "https://partner.example/callback", codeVerifier: verifier, now: "2026-12-29T18:00:00.000Z" }), /CLIENT_MISMATCH/);
  assert.throws(() => assertAuthorizationCodeRedemption(record(), { clientId: "application-123", tenantId, redirectUri: "https://evil.example/callback", codeVerifier: verifier, now: "2026-12-29T18:00:00.000Z" }), /REDIRECT_URI_MISMATCH/);
  const expired = { ...command.filter, expiresAt: { $gt: new Date("2020-01-01T00:00:00.000Z") } };
  assert.throws(() => assertSafeAuthorizationCodeConsumptionQuery(expired, command.update), /QUERY_FORBIDDEN/);
  assert.throws(() => buildAuthorizationCodeConsumption(input(), "111111111111111111111111"), /INPUT_INVALID/);
});

test("rejects extra update fields, version bypasses and unbranded candidates", () => {
  const command = buildAuthorizationCodeConsumption(input(), tenantId);
  assert.throws(() => assertSafeAuthorizationCodeConsumptionQuery(command.filter, { ...command.update, $unset: { consumedAt: 1 } }), /UPDATE_INVALID/);
  assert.throws(() => assertSafeAuthorizationCodeConsumptionQuery(command.filter, { $set: { status: "consumed", consumedAt: input().now } }), /UPDATE_INVALID/);
  assert.throws(() => buildAuthorizationCodeConsumption({ ...input(), candidate: { ...candidate() } }, tenantId), /INPUT_INVALID/);
});

test("rejects accessors and hostile proxies without reading untrusted getters", () => {
  let calls = 0;
  const hostile = input();
  Object.defineProperty(hostile, "codeHash", { enumerable: true, get() { calls += 1; return "a".repeat(64); } });
  assert.throws(() => buildAuthorizationCodeConsumption(hostile, tenantId), /INPUT_INVALID/);
  const proxy = new Proxy(input(), { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => buildAuthorizationCodeConsumption(proxy, tenantId), /INPUT_INVALID/);
  assert.equal(calls, 0);
});

test("model source binds consumption to authenticated tenant context and a private validated query", async () => {
  const source = await readFile(new URL("./models/DeveloperAuthorizationCode.ts", import.meta.url), "utf8");
  assert.match(source, /currentTenant\(\)/);
  assert.match(source, /buildAuthorizationCodeConsumption/);
  assert.match(source, /approvedQueries\.add\(query\)/);
  assert.match(source, /approvedQueries\.has\(this\)/);
  assert.match(source, /findOneAndUpdate\(command\.filter, command\.update/);
  assert.match(source, /OAUTH_CODE_LIFECYCLE_MUTATION_REQUIRES_ATOMIC_CONSUME/);
  assert.match(source, /versionKey: 'version', optimisticConcurrency: true/);
});
