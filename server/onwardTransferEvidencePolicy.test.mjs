import test from "node:test";
import assert from "node:assert/strict";
import { assertOnwardTransferEvidence } from "./onwardTransferEvidencePolicy.mjs";

const edge = () => ({
  destinationCountry: "GB",
  recipientId: "cloud-processor-uk",
  instrument: "standard-contractual-clauses",
  legalBasis: "approved-transfer-mechanism",
  legalRuleSetVersion: "UK-2026.11",
  safeguardEvidenceId: "safeguard-001",
  approvedBy: "privacy-reviewer-2",
  approvedAt: "2026-12-10T12:00:00.000Z",
  requiresExplicitConsent: false,
});

test("accepts an independently evidenced onward transfer edge", () => {
  assert.equal(assertOnwardTransferEvidence([edge()], "UG"), true);
});

test("requires explicit consent evidence when the reviewed rule evaluation requires it", () => {
  assert.throws(() => assertOnwardTransferEvidence([{ ...edge(), requiresExplicitConsent: true }], "UG"), /ONWARD_TRANSFER_EXPLICIT_CONSENT_EVIDENCE_REQUIRED/);
  assert.equal(assertOnwardTransferEvidence([{
    ...edge(),
    requiresExplicitConsent: true,
    consentRecordId: "consent-002",
    consentNoticeVersion: "notice-4",
    consentCapturedAt: "2026-12-09T12:00:00.000Z",
  }], "UG"), true);
});

test("rejects consent captured after the onward transfer approval", () => {
  assert.throws(() => assertOnwardTransferEvidence([{
    ...edge(),
    requiresExplicitConsent: true,
    consentRecordId: "consent-002",
    consentNoticeVersion: "notice-4",
    consentCapturedAt: "2026-12-11T12:00:00.000Z",
  }], "UG"), /ONWARD_TRANSFER_CONSENT_AFTER_APPROVAL/);
});

test("rejects same-country destinations and duplicate recipient edges", () => {
  assert.throws(() => assertOnwardTransferEvidence([edge()], "GB"), /ONWARD_TRANSFER_DESTINATION_INVALID/);
  assert.throws(() => assertOnwardTransferEvidence([edge(), edge()], "UG"), /ONWARD_TRANSFER_EDGE_DUPLICATE/);
});

test("rejects missing evidence, unexpected consent and unknown fields", () => {
  const incomplete = edge();
  delete incomplete.safeguardEvidenceId;
  assert.throws(() => assertOnwardTransferEvidence([incomplete], "UG"), /ONWARD_TRANSFER_EDGE_EVIDENCE_INCOMPLETE/);
  assert.throws(() => assertOnwardTransferEvidence([{ ...edge(), consentRecordId: "unexpected" }], "UG"), /ONWARD_TRANSFER_UNEXPECTED_CONSENT_EVIDENCE/);
  assert.throws(() => assertOnwardTransferEvidence([{ ...edge(), ignored: true }], "UG"), /ONWARD_TRANSFER_EDGE_INVALID/);
});

test("rejects sparse, accessor-backed and oversized edge collections", () => {
  const sparse = [];
  sparse.length = 1;
  assert.throws(() => assertOnwardTransferEvidence(sparse, "UG"), /ONWARD_TRANSFER_EDGES_INVALID/);
  const accessor = edge();
  Object.defineProperty(accessor, "recipientId", { enumerable: true, get() { throw new Error("getter must not execute"); } });
  assert.throws(() => assertOnwardTransferEvidence([accessor], "UG"), /ONWARD_TRANSFER_EDGE_INVALID/);
  assert.throws(() => assertOnwardTransferEvidence(Array(51).fill(edge()), "UG"), /ONWARD_TRANSFER_EDGES_INVALID/);
});
test("uses intrinsic Date validation without invoking overridden conversion methods", () => {
  let calls = 0;
  const hostile = new Date("2026-12-10T12:00:00.000Z");
  hostile.getTime = () => { calls += 1; throw new Error("getTime override executed"); };
  hostile.valueOf = () => { calls += 1; throw new Error("valueOf override executed"); };
  Object.defineProperty(hostile, Symbol.toPrimitive, { configurable: true, value() { calls += 1; throw new Error("primitive override executed"); } });
  assert.equal(assertOnwardTransferEvidence([{ ...edge(), approvedAt: hostile }], "UG"), true);
  assert.equal(calls, 0);
  const invalid = new Date(Number.NaN);
  invalid.getTime = () => { calls += 1; return Date.parse("2026-12-10T12:00:00.000Z"); };
  assert.throws(() => assertOnwardTransferEvidence([{ ...edge(), approvedAt: invalid }], "UG"), /ONWARD_TRANSFER_APPROVED_AT_INVALID/);
  assert.equal(calls, 0);
});

test("snapshots Proxy edge records without invoking get traps", () => {
  let reads = 0;
  const hostile = new Proxy(edge(), { get() { reads += 1; throw new Error("get trap invoked"); } });
  assert.equal(assertOnwardTransferEvidence([hostile], "UG"), true);
  assert.equal(reads, 0);
});

test("cross-border assessment model guards legacy update query middleware", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/CrossBorderTransferAssessment.ts", import.meta.url), "utf8");
  assert.match(source, /for \(const operation of \['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace'\] as const\)/);
  assert.match(source, /CROSSBORDERTRANSFERASSESSMENT_LIFECYCLE_QUERY_MUTATION_FORBIDDEN/);
});


test("rejects ASCII control bytes and DEL in every onward-transfer text field", () => {
  const fields = [
    "destinationCountry", "recipientId", "instrument", "legalBasis",
    "legalRuleSetVersion", "safeguardEvidenceId", "approvedBy",
  ];
  for (const field of fields) {
    for (const control of [String.fromCharCode(0), String.fromCharCode(10), String.fromCharCode(127)]) {
      assert.throws(
        () => assertOnwardTransferEvidence([{ ...edge(), [field]: "safe" + control + "value" }], "UG"),
        /ONWARD_TRANSFER_.*_INVALID/,
      );
    }
  }
  assert.throws(() => assertOnwardTransferEvidence([{
    ...edge(),
    requiresExplicitConsent: true,
    consentRecordId: "safe" + String.fromCharCode(10) + "value",
    consentNoticeVersion: "notice-1",
    consentCapturedAt: "2026-12-09T12:00:00.000Z",
  }], "UG"), /ONWARD_TRANSFER_.*_INVALID/);
  assert.throws(() => assertOnwardTransferEvidence([{
    ...edge(),
    requiresExplicitConsent: true,
    consentRecordId: "consent-1",
    consentNoticeVersion: "safe" + String.fromCharCode(127) + "value",
    consentCapturedAt: "2026-12-09T12:00:00.000Z",
  }], "UG"), /ONWARD_TRANSFER_.*_INVALID/);
});

test("snapshots Proxy edge collections without invoking get traps", () => {
  let reads = 0;
  const hostile = new Proxy([edge()], { get() { reads += 1; throw new Error("array get trap invoked"); } });
  assert.equal(assertOnwardTransferEvidence(hostile, "UG"), true);
  assert.equal(reads, 0);
});

test("normalizes hostile and revoked edge collection reflection failures", () => {
  const hostileKeys = new Proxy([edge()], { ownKeys() { throw new Error("ownKeys trap"); } });
  assert.throws(() => assertOnwardTransferEvidence(hostileKeys, "UG"), /ONWARD_TRANSFER_EDGES_INVALID/);
  const hostilePrototype = new Proxy([edge()], { getPrototypeOf() { throw new Error("getPrototypeOf trap"); } });
  assert.throws(() => assertOnwardTransferEvidence(hostilePrototype, "UG"), /ONWARD_TRANSFER_EDGES_INVALID/);
  const revoked = Proxy.revocable([edge()], {});
  revoked.revoke();
  assert.throws(() => assertOnwardTransferEvidence(revoked.proxy, "UG"), /ONWARD_TRANSFER_EDGES_INVALID/);
});

test("rejects edge collection symbols and non-index own properties", () => {
  const symbolEdges = [edge()];
  symbolEdges[Symbol("unexpected")] = true;
  assert.throws(() => assertOnwardTransferEvidence(symbolEdges, "UG"), /ONWARD_TRANSFER_EDGES_INVALID/);
  const extraEdges = [edge()];
  extraEdges.metadata = "unexpected";
  assert.throws(() => assertOnwardTransferEvidence(extraEdges, "UG"), /ONWARD_TRANSFER_EDGES_INVALID/);
});


test("normalizes hostile thrown Proxy values without inspecting them during edge snapshot", () => {
  let thrownReads = 0;
  const hostileThrown = new Proxy({}, {
    get() { thrownReads += 1; throw new Error("thrown value get trap"); },
    getPrototypeOf() { thrownReads += 1; throw new Error("thrown value prototype trap"); },
  });
  for (const trap of ["ownKeys", "getPrototypeOf", "getOwnPropertyDescriptor"]) {
    const hostile = new Proxy([edge()], { [trap]() { throw hostileThrown; } });
    assert.throws(() => assertOnwardTransferEvidence(hostile, "UG"), /ONWARD_TRANSFER_EDGES_INVALID/);
  }
  const hostileRecord = new Proxy(edge(), { ownKeys() { throw hostileThrown; } });
  assert.throws(() => assertOnwardTransferEvidence([hostileRecord], "UG"), /ONWARD_TRANSFER_EDGE_INVALID/);
  assert.equal(thrownReads, 0);
});


test("rejects C1 controls, bidi format controls and Unicode line separators in onward-transfer text", () => {
  const fields = [
    "destinationCountry", "recipientId", "instrument", "legalBasis",
    "legalRuleSetVersion", "safeguardEvidenceId", "approvedBy",
  ];
  const forbidden = ["\\u0085", "\\u009f", "\\u061c", "\\u200e", "\\u200f",
    "\\u202e", "\\u2066", "\\u2069", "\\u2028", "\\u2029"];
  for (const field of fields) {
    for (const control of forbidden) {
      assert.throws(
        () => assertOnwardTransferEvidence([{ ...edge(), [field]: "safe" + control + "value" }], "UG"),
        /ONWARD_TRANSFER_.*_INVALID/,
      );
    }
  }
  assert.throws(
    () => assertOnwardTransferEvidence([edge()], "U\\u0085G"),
    /ONWARD_TRANSFER_ORIGIN_COUNTRY_INVALID/,
  );
  assert.equal(assertOnwardTransferEvidence([{ ...edge(), recipientId: "family\\u200dmember" }], "UG"), true);
});
