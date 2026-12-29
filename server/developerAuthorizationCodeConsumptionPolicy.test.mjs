import test from "node:test";
import assert from "node:assert/strict";
import {
  buildAuthorizationCodeConsumption,
  assertSafeAuthorizationCodeConsumptionQuery,
} from "./developerAuthorizationCodeConsumptionPolicy.mjs";

const input = () => ({
  authorizationCodeId: "0123456789abcdef01234567",
  clientId: "application-123",
  redirectUri: "https://partner.example/callback",
  codeHash: "a".repeat(64),
  expectedVersion: 3,
  now: new Date("2026-12-29T18:00:00.000Z"),
});

test("builds an exact tenant/client/redirect/hash/expiry/version compare-and-set", () => {
  const command = buildAuthorizationCodeConsumption(input(), "abcdef0123456789abcdef01");
  assert.equal(command.filter.status, "issued");
  assert.equal(command.filter.consumedAt, null);
  assert.equal(command.filter.version, 3);
  assert.equal(command.filter.expiresAt.$gt.toISOString(), "2026-12-29T18:00:00.000Z");
  assert.deepEqual(command.update.$set, { status: "consumed", consumedAt: input().now });
  assert.deepEqual(command.update.$inc, { version: 1 });
  assert.equal(assertSafeAuthorizationCodeConsumptionQuery(command.filter, command.update), true);
  assert.equal(Object.isFrozen(command), true);
});

test("rejects stale, replayed, cross-tenant or expired predicates", () => {
  const command = buildAuthorizationCodeConsumption(input(), "abcdef0123456789abcdef01");
  for (const field of ["tenantId", "clientId", "redirectUri", "codeHash", "status", "consumedAt", "version"]) {
    const filter = { ...command.filter, [field]: field === "version" ? 2 : field === "status" ? "consumed" : field === "consumedAt" ? new Date() : "attacker" };
    assert.throws(() => assertSafeAuthorizationCodeConsumptionQuery(filter, command.update), /QUERY_FORBIDDEN/);
  }
  const expired = { ...command.filter, expiresAt: { $gt: new Date("2020-01-01T00:00:00.000Z") } };
  assert.throws(() => assertSafeAuthorizationCodeConsumptionQuery(expired, command.update), /QUERY_FORBIDDEN/);
});

test("rejects extra update fields, version bypasses and malformed inputs", () => {
  const command = buildAuthorizationCodeConsumption(input(), "abcdef0123456789abcdef01");
  assert.throws(() => assertSafeAuthorizationCodeConsumptionQuery(command.filter, { ...command.update, $unset: { consumedAt: 1 } }), /UPDATE_INVALID/);
  assert.throws(() => assertSafeAuthorizationCodeConsumptionQuery(command.filter, { $set: { status: "consumed", consumedAt: input().now } }), /UPDATE_INVALID/);
  assert.throws(() => buildAuthorizationCodeConsumption({ ...input(), expectedVersion: -1 }, "abcdef0123456789abcdef01"), /INPUT_INVALID/);
  assert.throws(() => buildAuthorizationCodeConsumption({ ...input(), codeHash: "plaintext-code" }, "abcdef0123456789abcdef01"), /INPUT_INVALID/);
});

test("rejects accessors and hostile proxies without reading untrusted getters", () => {
  let calls = 0;
  const hostile = input();
  Object.defineProperty(hostile, "clientId", { enumerable: true, get() { calls += 1; return "application-123"; } });
  assert.throws(() => buildAuthorizationCodeConsumption(hostile, "abcdef0123456789abcdef01"), /INPUT_INVALID/);
  const proxy = new Proxy(input(), { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => buildAuthorizationCodeConsumption(proxy, "abcdef0123456789abcdef01"), /INPUT_INVALID/);
  assert.equal(calls, 0);
});

test("model source binds consumption to authenticated tenant context and blocks alternate writes", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/DeveloperAuthorizationCode.ts", import.meta.url), "utf8");
  assert.match(source, /currentTenant\(\)/);
  assert.match(source, /findOneAndUpdate\(command\.filter, command\.update/);
  assert.match(source, /pre\('findOneAndUpdate'/);
  assert.match(source, /OAUTH_CODE_LIFECYCLE_MUTATION_REQUIRES_ATOMIC_CONSUME/);
  assert.match(source, /versionKey: 'version', optimisticConcurrency: true/);
});
