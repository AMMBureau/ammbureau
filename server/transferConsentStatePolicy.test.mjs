import test from "node:test";
import assert from "node:assert/strict";
import { assertTransferConsentLifecycle } from "./transferConsentStatePolicy.mjs";

const valid = () => ({
  status: "valid",
  capturedAt: "2026-12-01T00:00:00.000Z",
  revokedAt: null,
  revokedBy: null,
  assessmentStatus: "approved",
  instrument: "explicit-consent",
  approvedAt: "2026-12-02T00:00:00.000Z",
});

test("accepts valid consent captured before transfer approval", () => {
  assert.equal(assertTransferConsentLifecycle(valid()), true);
});

test("rejects consent captured after the assessment was approved", () => {
  assert.throws(() => assertTransferConsentLifecycle({
    ...valid(), capturedAt: "2026-12-03T00:00:00.000Z",
  }), /TRANSFER_CONSENT_CAPTURED_AFTER_APPROVAL/);
});

test("requires an approval timestamp for every approved assessment instrument", () => {
  for (const instrument of ["explicit-consent", "adequacy", "standard-contractual-clauses"]) {
    assert.throws(() => assertTransferConsentLifecycle({
      ...valid(), instrument, approvedAt: null,
    }), /TRANSFER_CONSENT_APPROVAL_TIMESTAMP_REQUIRED/);
  }
});

test("requires both revocation timestamp and actor for revoked consent", () => {
  assert.throws(() => assertTransferConsentLifecycle({
    ...valid(), status: "revoked", revokedAt: "2026-12-04T00:00:00.000Z",
  }), /TRANSFER_CONSENT_REVOCATION_EVIDENCE_INCOMPLETE/);
  assert.throws(() => assertTransferConsentLifecycle({
    ...valid(), status: "revoked", revokedBy: "privacy-officer-1",
  }), /TRANSFER_CONSENT_REVOCATION_EVIDENCE_INCOMPLETE/);
});

test("rejects blank and whitespace-only revocation actors", () => {
  for (const revokedBy of ["", " ", "\t\n"]) {
    assert.throws(() => assertTransferConsentLifecycle({
      ...valid(), status: "revoked", revokedAt: "2026-12-04T00:00:00.000Z",
      revokedBy, assessmentStatus: "revoked",
    }), /TRANSFER_CONSENT_REVOKER_INVALID/);
  }
});

test("rejects revocation timestamps earlier than consent capture", () => {
  assert.throws(() => assertTransferConsentLifecycle({
    ...valid(), status: "revoked", revokedAt: "2026-11-30T23:59:59.999Z",
    revokedBy: "privacy-officer-1", assessmentStatus: "revoked",
  }), /TRANSFER_CONSENT_REVOCATION_PRECEDES_CAPTURE/);
});

test("accepts revocation at the same instant as consent capture", () => {
  assert.equal(assertTransferConsentLifecycle({
    ...valid(), status: "revoked", revokedAt: "2026-12-01T00:00:00.000Z",
    revokedBy: "privacy-officer-1", assessmentStatus: "revoked",
  }), true);
});

test("rejects stale revocation metadata when consent is marked valid or expired", () => {
  for (const status of ["valid", "expired"]) {
    assert.throws(() => assertTransferConsentLifecycle({
      ...valid(), status, revokedAt: "2026-12-04T00:00:00.000Z", revokedBy: "privacy-officer-1",
    }), /TRANSFER_CONSENT_REVOCATION_STATE_MISMATCH/);
  }
});

test("accepts a complete revoked consent record only after the assessment is no longer approved", () => {
  assert.equal(assertTransferConsentLifecycle({
    ...valid(), status: "revoked", revokedAt: "2026-12-04T00:00:00.000Z",
    revokedBy: "privacy-officer-1", assessmentStatus: "revoked",
  }), true);
  assert.throws(() => assertTransferConsentLifecycle({
    ...valid(), status: "revoked", revokedAt: "2026-12-04T00:00:00.000Z",
    revokedBy: "privacy-officer-1",
  }), /TRANSFER_CONSENT_NOT_VALID_FOR_APPROVAL/);
});

test("rejects malformed, inherited and accessor-backed consent state", () => {
  assert.throws(() => assertTransferConsentLifecycle({ ...valid(), capturedAt: "not-a-date" }), /TRANSFER_CONSENT_CAPTURED_AT_INVALID/);
  assert.throws(() => assertTransferConsentLifecycle(Object.assign(Object.create({ status: "valid" }), valid())), /TRANSFER_CONSENT_STATE_INVALID/);
  let calls = 0;
  const accessor = valid();
  Object.defineProperty(accessor, "status", { enumerable: true, get() { calls += 1; return "valid"; } });
  assert.throws(() => assertTransferConsentLifecycle(accessor), /TRANSFER_CONSENT_STATE_INVALID/);
  assert.equal(calls, 0);
});

test("uses intrinsic Date validation without invoking overridden conversion methods", () => {
  let calls = 0;
  const hostile = new Date("2026-12-01T00:00:00.000Z");
  hostile.getTime = () => { calls += 1; throw new Error("getTime override executed"); };
  hostile.valueOf = () => { calls += 1; throw new Error("valueOf override executed"); };
  Object.defineProperty(hostile, Symbol.toPrimitive, { configurable: true, value() { calls += 1; throw new Error("primitive override executed"); } });
  assert.equal(assertTransferConsentLifecycle({ ...valid(), capturedAt: hostile }), true);
  assert.equal(calls, 0);
  const invalid = new Date(Number.NaN);
  invalid.getTime = () => { calls += 1; return 0; };
  assert.throws(() => assertTransferConsentLifecycle({ ...valid(), capturedAt: invalid }), /TRANSFER_CONSENT_CAPTURED_AT_INVALID/);
  assert.equal(calls, 0);
});

test("uses an own-data descriptor snapshot instead of Proxy get trap values", () => {
  const revokedWithoutEvidence = {
    ...valid(), status: "revoked", revokedAt: null, revokedBy: null,
  };
  const deceptive = new Proxy(revokedWithoutEvidence, {
    get(target, key, receiver) {
      if (key === "status") return "valid";
      return Reflect.get(target, key, receiver);
    },
  });
  assert.throws(() => assertTransferConsentLifecycle(deceptive), /TRANSFER_CONSENT_REVOCATION_EVIDENCE_INCOMPLETE/);
});

test("normalizes hostile Proxy reflection failures to a stable denial", () => {
  const handlers = [
    { getPrototypeOf() { throw new Error("hostile prototype trap"); } },
    { ownKeys() { throw new Error("hostile ownKeys trap"); } },
    { getOwnPropertyDescriptor() { throw new Error("hostile descriptor trap"); } },
  ];
  for (const handler of handlers) {
    const hostile = new Proxy(valid(), handler);
    assert.throws(() => assertTransferConsentLifecycle(hostile), {
      name: "TypeError", message: "TRANSFER_CONSENT_STATE_INVALID",
    });
  }
});

test("rejects unknown assessment states and transfer instruments", () => {
  assert.throws(() => assertTransferConsentLifecycle({ ...valid(), assessmentStatus: "approved-ish" }), /TRANSFER_CONSENT_ASSESSMENT_STATUS_INVALID/);
  assert.throws(() => assertTransferConsentLifecycle({ ...valid(), instrument: "custom-unapproved" }), /TRANSFER_CONSENT_INSTRUMENT_INVALID/);
});

test("rejects malformed or oversized revocation actor identifiers", () => {
  for (const revokedBy of [" privacy-officer", "privacy-officer ", "x".repeat(129)]) {
    assert.throws(() => assertTransferConsentLifecycle({
      ...valid(), status: "revoked", revokedAt: "2026-12-04T00:00:00.000Z",
      revokedBy, assessmentStatus: "revoked",
    }), /TRANSFER_CONSENT_REVOKER_INVALID/);
  }
});

test("rejects control characters in transfer-consent revocation actors", () => {
  for (const revokedBy of [
    "privacy" + String.fromCharCode(0) + "officer",
    "privacy" + String.fromCharCode(10) + "officer",
    "privacy" + String.fromCharCode(127) + "officer",
  ]) {
    assert.throws(() => assertTransferConsentLifecycle({
      ...valid(), status: "revoked", revokedAt: "2026-12-04T00:00:00.000Z",
      revokedBy, assessmentStatus: "revoked",
    }), /TRANSFER_CONSENT_REVOKER_INVALID/);
  }
});


test("rejects C1 controls, bidi formatting controls and Unicode line separators in revocation actors", () => {
  const invalidActors = [
    "privacy" + String.fromCharCode(0x0085) + "officer",
    "privacy" + String.fromCharCode(0x009f) + "officer",
    "privacy" + String.fromCharCode(0x061c) + "officer",
    "privacy" + String.fromCharCode(0x200e) + "officer",
    "privacy" + String.fromCharCode(0x202e) + "officer",
    "privacy" + String.fromCharCode(0x2066) + "officer",
    "privacy" + String.fromCharCode(0x2069) + "officer",
    "privacy" + String.fromCharCode(0x2028) + "officer",
    "privacy" + String.fromCharCode(0x2029) + "officer",
  ];
  for (const revokedBy of invalidActors) {
    assert.throws(() => assertTransferConsentLifecycle({
      ...valid(),
      status: "revoked",
      revokedAt: "2026-12-04T00:00:00.000Z",
      revokedBy,
      assessmentStatus: "revoked",
    }), /TRANSFER_CONSENT_REVOKER_INVALID/);
  }
});

test("preserves legitimate zero-width joiners in revocation actor identifiers", () => {
  const revokedBy = "privacy" + String.fromCharCode(0x200d) + "officer";
  assert.equal(assertTransferConsentLifecycle({
    ...valid(),
    status: "revoked",
    revokedAt: "2026-12-04T00:00:00.000Z",
    revokedBy,
    assessmentStatus: "revoked",
  }), true);
});
