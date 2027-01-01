import test from "node:test";
import assert from "node:assert/strict";
import {
  assertContributionIntakeSnapshot,
  assertContributionReconciliation,
  assertContributionReversal,
} from "./fmpContributionIntakePolicy.mjs";

const base = (overrides = {}) => ({
  contributionId: "contribution-1",
  tenantId: "tenant-1",
  partnerId: "partner-1",
  agreementId: "agreement-1",
  packageId: "grant-package",
  packageVersion: 3,
  contributionType: "grant",
  currency: "EUR",
  amountMinor: 125000,
  status: "received_unreconciled",
  sourceReference: "provider-ref-1",
  receivedAt: "2027-01-01T12:00:00.000Z",
  evidenceRefs: ["bank-statement-1", "approval-record-1"],
  restrictionCode: "education",
  recordedBy: "finance-operator-1",
  ...overrides,
});

test("validates immutable evidence-backed intake without claiming verified receipt or financial side effects", () => {
  const result = assertContributionIntakeSnapshot(base());
  assert.equal(result.immutable, true);
  assert.equal(result.evidenceVerified, false);
  assert.equal(result.reconciliationVerified, false);
  assert.equal(result.liveFundsAcceptanceEnabled, false);
  assert.equal(result.receiptIssued, false);
  assert.equal(result.entitlementCreated, false);
  assert.equal(result.ledgerPostingCreated, false);
  assert.equal(result.payoutInstructionCreated, false);
});

test("requires explicit restriction for grants and rejects malformed currency or non-integer minor units", () => {
  assert.throws(() => assertContributionIntakeSnapshot(base({ restrictionCode: null })), /FMP_ACC_GRANT_RESTRICTION_REQUIRED/);
  assert.throws(() => assertContributionIntakeSnapshot(base({ currency: "EURO" })), /FMP_ACC_CURRENCY_INVALID/);
  assert.throws(() => assertContributionIntakeSnapshot(base({ amountMinor: 1.25 })), /FMP_ACC_AMOUNT_INVALID/);
});

test("requires evidence and canonical receipt timestamp before received or reconciled states", () => {
  assert.throws(() => assertContributionIntakeSnapshot(base({ evidenceRefs: null })), /FMP_ACC_RECEIPT_EVIDENCE_REQUIRED/);
  assert.throws(() => assertContributionIntakeSnapshot(base({ receivedAt: "1 January 2027" })), /FMP_ACC_RECEIVED_AT_INVALID/);
  assert.throws(() => assertContributionIntakeSnapshot(base({ status: "reconciled", evidenceRefs: null })), /FMP_ACC_RECEIPT_EVIDENCE_REQUIRED/);
});

test("requires valuation evidence for in-kind contributions and unique evidence references", () => {
  assert.throws(() => assertContributionIntakeSnapshot(base({ contributionType: "in_kind", evidenceRefs: null })), /FMP_ACC_RECEIPT_EVIDENCE_REQUIRED/);
  assert.throws(() => assertContributionIntakeSnapshot(base({ evidenceRefs: ["same", "same"] })), /FMP_ACC_EVIDENCE_INVALID/);
});

test("reconciliation requires exact amount, currency, source reference and independent reviewer", () => {
  const input = {
    tenantId: "tenant-1", contributionId: "contribution-1", contributionStatus: "received_unreconciled",
    currency: "EUR", expectedAmountMinor: 125000, observedAmountMinor: 125000,
    sourceReference: "provider-ref-1", statementEvidenceRef: "statement-1",
    recordedBy: "finance-operator-1", reconciledBy: "independent-reviewer-1",
  };
  const result = assertContributionReconciliation(input);
  assert.equal(result.status, "reconciled");
  assert.equal(result.reconciliationVerified, true);
  assert.equal(result.liveFundsAcceptanceEnabled, false);
  assert.equal(result.receiptIssued, false);
  assert.throws(() => assertContributionReconciliation({ ...input, observedAmountMinor: 124999 }), /FMP_ACC_AMOUNT_MISMATCH/);
  assert.throws(() => assertContributionReconciliation({ ...input, reconciledBy: input.recordedBy }), /FMP_ACC_INDEPENDENT_RECONCILER_REQUIRED/);
  assert.throws(() => assertContributionReconciliation({ ...input, contributionStatus: "proposed" }), /FMP_ACC_NOT_RECONCILABLE/);
});

test("reversal requires a reconciled original, independent actor and bounded amount", () => {
  const input = {
    tenantId: "tenant-1", contributionId: "contribution-1", originalStatus: "reconciled",
    currency: "EUR", originalAmountMinor: 125000, reversalAmountMinor: 25000,
    sourceReference: "provider-ref-1", reversalEvidenceRef: "refund-evidence-1",
    reasonCode: "partial_refund", recordedBy: "finance-operator-1", reversedBy: "independent-reviewer-1",
  };
  const result = assertContributionReversal(input);
  assert.equal(result.appendOnly, true);
  assert.equal(result.originalRecordChanged, false);
  assert.equal(result.ledgerReversalPosted, false);
  assert.throws(() => assertContributionReversal({ ...input, originalStatus: "proposed" }), /FMP_ACC_REVERSAL_REQUIRES_RECONCILED_ORIGINAL/);
  assert.throws(() => assertContributionReversal({ ...input, reversalAmountMinor: 125001 }), /FMP_ACC_REVERSAL_EXCEEDS_ORIGINAL/);
  assert.throws(() => assertContributionReversal({ ...input, reversedBy: input.recordedBy }), /FMP_ACC_INDEPENDENT_REVERSER_REQUIRED/);
});

test("rejects hostile, accessor-backed and extra top-level inputs without invoking getters", () => {
  const value = base();
  const hostile = new Proxy(value, { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => assertContributionIntakeSnapshot(hostile), /FMP_ACC_INTAKE_INVALID/);
  assert.throws(() => assertContributionIntakeSnapshot({ ...value, extra: true }), /FMP_ACC_INTAKE_INVALID/);
  let calls = 0;
  const accessor = { ...value };
  Object.defineProperty(accessor, "recordedBy", { enumerable: true, get() { calls += 1; return "actor"; } });
  assert.throws(() => assertContributionIntakeSnapshot(accessor), /FMP_ACC_INTAKE_INVALID/);
  assert.equal(calls, 0);
});
