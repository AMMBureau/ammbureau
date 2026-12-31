import test from "node:test";
import assert from "node:assert/strict";
import { normalizeJurisdictionContext } from "./jurisdictionContext.mjs";

const valid = () => ({
  decisionId: "decision-1",
  requestId: "request-1",
  tenantId: "tenant-1",
  actorType: "service",
  actorId: "member-api",
  action: "profile.read",
  resourceType: "member",
  resourceId: "member-7",
  module: "member-services",
  purpose: "member-service-delivery",
  requestedAt: "2026-12-30T09:00:00.000Z",
  facts: [{
    kind: "service-location",
    jurisdictionCode: "ES",
    sourceType: "verified-record",
    sourceReference: "evidence:location-1",
    confidence: 0.95,
    observedAt: "2026-12-30T08:55:00.000Z",
    purpose: "member-service-delivery",
  }],
});

test("normalizes, snapshots and freezes a valid jurisdiction context", () => {
  const input = valid();
  const result = normalizeJurisdictionContext(input);
  assert.equal(result.tenantId, "tenant-1");
  assert.equal(result.facts[0].jurisdictionCode, "ES");
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.facts), true);
  assert.equal(Object.isFrozen(result.facts[0]), true);
  input.facts[0].jurisdictionCode = "NG";
  assert.equal(result.facts[0].jurisdictionCode, "ES");
});

test("rejects missing and unknown context fields", () => {
  const missing = valid();
  delete missing.tenantId;
  assert.throws(() => normalizeJurisdictionContext(missing), {
    name: "TypeError", message: "INVALID_JURISDICTION_CONTEXT",
  });
  assert.throws(() => normalizeJurisdictionContext({ ...valid(), legalConclusion: "permitted" }), {
    name: "TypeError", message: "INVALID_JURISDICTION_CONTEXT",
  });
});

test("rejects accessor-backed and hostile Proxy input without invoking accessors", () => {
  const accessor = valid();
  Object.defineProperty(accessor, "tenantId", { enumerable: true, get() { throw new Error("no"); } });
  assert.throws(() => normalizeJurisdictionContext(accessor), {
    name: "TypeError", message: "INVALID_JURISDICTION_CONTEXT",
  });
  for (const handler of [
    { getPrototypeOf() { throw new Error("trap"); } },
    { ownKeys() { throw new Error("trap"); } },
    { getOwnPropertyDescriptor() { throw new Error("trap"); } },
  ]) {
    assert.throws(() => normalizeJurisdictionContext(new Proxy(valid(), handler)), {
      name: "TypeError", message: "INVALID_JURISDICTION_CONTEXT",
    });
  }
});

test("rejects malformed, sparse, overlong and purpose-mismatched jurisdiction facts", () => {
  const badConfidence = valid();
  badConfidence.facts[0].confidence = 1.01;
  const badPurpose = valid();
  badPurpose.facts[0].purpose = "unrelated-purpose";
  const sparse = valid();
  sparse.facts = new Array(1);
  const unknownFact = valid();
  unknownFact.facts[0].rawCoordinates = "must-not-be-accepted";
  for (const candidate of [badConfidence, badPurpose, sparse, unknownFact]) {
    assert.throws(() => normalizeJurisdictionContext(candidate), {
      name: "TypeError", message: "INVALID_JURISDICTION_CONTEXT",
    });
  }
});

test("rejects invalid jurisdiction codes, timestamps and unapproved source types", () => {
  const badCode = valid();
  badCode.facts[0].jurisdictionCode = "es";
  const badTime = valid();
  badTime.facts[0].observedAt = "yesterday";
  const badSource = valid();
  badSource.facts[0].sourceType = "model-inference";
  for (const candidate of [badCode, badTime, badSource]) {
    assert.throws(() => normalizeJurisdictionContext(candidate), {
      name: "TypeError", message: "INVALID_JURISDICTION_CONTEXT",
    });
  }
});

test("empty jurisdiction facts are accepted as unresolved context, not permission", () => {
  const input = valid();
  input.facts = [];
  const result = normalizeJurisdictionContext(input);
  assert.deepEqual(result.facts, []);
});
