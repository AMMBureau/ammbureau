import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import {
  createDeveloperWebhookSignature,
  verifyDeveloperWebhookSignature,
} from "./developerWebhookSignaturePolicy.mjs";

const signingKey = randomBytes(32);
const rawBody = Buffer.from('{"event":"member.profile.updated","data":{"id":"opaque-1"}}');
const base = (overrides = {}) => {
  const timestamp = 1_800_000_000;
  return {
    keyId: "key-v2",
    expectedKeyId: "key-v2",
    timestamp,
    signature: createDeveloperWebhookSignature({ timestamp, rawBody, signingKey }),
    rawBody,
    signingKey,
    nowSeconds: timestamp,
    ...overrides,
  };
};

test("accepts a valid signature over exact raw bytes and returns no key or payload", () => {
  const result = verifyDeveloperWebhookSignature(base());
  assert.deepEqual(result, { accepted: true, reason: "signature_valid" });
  assert.equal(JSON.stringify(result).includes(signingKey.toString("hex")), false);
  assert.equal(JSON.stringify(result).includes(rawBody.toString()), false);
});

test("rejects altered bytes, key rotation mismatch and stale or future timestamps", () => {
  const valid = base();
  assert.deepEqual(verifyDeveloperWebhookSignature({
    ...valid, rawBody: Buffer.from(valid.rawBody.toString() + " "),
  }), { accepted: false, reason: "signature_invalid" });
  assert.deepEqual(verifyDeveloperWebhookSignature({
    ...valid, expectedKeyId: "key-v3",
  }), { accepted: false, reason: "key_id_mismatch" });
  assert.deepEqual(verifyDeveloperWebhookSignature({
    ...valid, nowSeconds: valid.timestamp + 301,
  }), { accepted: false, reason: "timestamp_expired" });
  assert.deepEqual(verifyDeveloperWebhookSignature({
    ...valid, nowSeconds: valid.timestamp - 301,
  }), { accepted: false, reason: "timestamp_in_future" });
});

test("accepts the configured tolerance boundary and rejects a malformed signature", () => {
  const valid = base();
  assert.equal(verifyDeveloperWebhookSignature({
    ...valid, nowSeconds: valid.timestamp + 300,
  }).accepted, true);
  assert.deepEqual(verifyDeveloperWebhookSignature({
    ...valid, signature: "0".repeat(64),
  }), { accepted: false, reason: "signature_invalid" });
});

test("rejects malformed or oversized inputs and enforces a bounded clock tolerance", () => {
  const valid = base();
  assert.throws(() => verifyDeveloperWebhookSignature({ ...valid, extra: true }), /INPUT_INVALID/);
  assert.throws(() => verifyDeveloperWebhookSignature({ ...valid, signingKey: Buffer.alloc(31) }), /INPUT_INVALID/);
  assert.throws(() => verifyDeveloperWebhookSignature({ ...valid, rawBody: Buffer.alloc(1_048_577) }), /INPUT_INVALID/);
  assert.throws(() => verifyDeveloperWebhookSignature({ ...valid, timestamp: 1.5 }), /INPUT_INVALID/);
  assert.throws(() => verifyDeveloperWebhookSignature({ ...valid, toleranceSeconds: 0 }), /TOLERANCE_INVALID/);
  assert.throws(() => verifyDeveloperWebhookSignature({ ...valid, toleranceSeconds: 901 }), /TOLERANCE_INVALID/);
});

test("rejects accessors without invoking them", () => {
  const hostile = base();
  let reads = 0;
  Object.defineProperty(hostile, "signingKey", {
    enumerable: true, get() { reads += 1; return signingKey; },
  });
  assert.throws(() => verifyDeveloperWebhookSignature(hostile), /INPUT_INVALID/);
  assert.equal(reads, 0);
});
