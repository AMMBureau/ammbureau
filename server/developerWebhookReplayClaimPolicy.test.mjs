import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDeveloperWebhookReplayClaim,
  evaluateDeveloperWebhookReplayInsertResult,
  getDeveloperWebhookReplayIndexSpecs,
} from "./developerWebhookReplayClaimPolicy.mjs";

const event = (overrides = {}) => ({
  tenantId: "tenant-a",
  providerId: "provider-x",
  endpointId: "endpoint-7",
  eventId: "evt-900",
  receivedAtSeconds: 1_800_000_000,
  rawBody: Buffer.from('{"event":"member.updated"}'),
  ...overrides,
});

test("builds tenant/provider/endpoint/event-scoped replay claim with bounded retention", () => {
  const claim = buildDeveloperWebhookReplayClaim(event());
  assert.equal(claim.tenantId, "tenant-a");
  assert.equal(claim.expiresAt.getTime(), (1_800_000_000 + 604_800) * 1000);
  assert.match(claim.payloadSha256, /^[a-f0-9]{64}$/);
  assert.equal(claim.claimState, "claimed");
  assert.equal(Object.hasOwn(claim, "rawBody"), false);
  assert.equal(Object.hasOwn(claim, "signingKey"), false);
  assert.equal(Object.isFrozen(claim), true);
});

test("keeps tenant, provider, endpoint and event dimensions distinct", () => {
  const claim = buildDeveloperWebhookReplayClaim(event({ tenantId: "tenant-b", eventId: "evt-901" }));
  assert.equal(claim.tenantId, "tenant-b");
  assert.equal(claim.eventId, "evt-901");
});

test("dispatch is permitted only after a successful unique insert", () => {
  assert.deepEqual(evaluateDeveloperWebhookReplayInsertResult({ inserted: true, duplicateKey: false }), {
    acceptedForDispatch: true, reason: "first_delivery_claimed",
  });
  assert.deepEqual(evaluateDeveloperWebhookReplayInsertResult({ inserted: false, duplicateKey: true }), {
    acceptedForDispatch: false, reason: "duplicate_delivery",
  });
  assert.deepEqual(evaluateDeveloperWebhookReplayInsertResult({ inserted: false, duplicateKey: false }), {
    acceptedForDispatch: false, reason: "duplicate_delivery",
  });
});

test("rejects malformed identities, body sizes, timestamps and unknown input", () => {
  assert.throws(() => buildDeveloperWebhookReplayClaim(event({ tenantId: "../tenant" })), /IDENTITY_INVALID/);
  assert.throws(() => buildDeveloperWebhookReplayClaim(event({ receivedAtSeconds: -1 })), /INPUT_INVALID/);
  assert.throws(() => buildDeveloperWebhookReplayClaim(event({ rawBody: Buffer.alloc(1_048_577) })), /INPUT_INVALID/);
  assert.throws(() => buildDeveloperWebhookReplayClaim(event({ extra: true })), /INPUT_INVALID/);
  assert.throws(() => evaluateDeveloperWebhookReplayInsertResult({ inserted: true, duplicateKey: true }), /RESULT_INVALID/);
});

test("rejects accessors without invoking them and exposes defensive index specs", () => {
  const hostile = event();
  let reads = 0;
  Object.defineProperty(hostile, "tenantId", {
    enumerable: true, get() { reads += 1; return "tenant-a"; },
  });
  assert.throws(() => buildDeveloperWebhookReplayClaim(hostile), /INPUT_INVALID/);
  assert.equal(reads, 0);

  const first = getDeveloperWebhookReplayIndexSpecs();
  assert.throws(() => { first[0].key.tenantId = 9; }, TypeError);
  const second = getDeveloperWebhookReplayIndexSpecs();
  assert.equal(second[0].key.tenantId, 1);
  assert.equal(second[0].unique, true);
  assert.equal(second[1].key.expiresAt, 1);
  assert.equal(second[1].expireAfterSeconds, 0);
});
