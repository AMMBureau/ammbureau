import test from "node:test";
import assert from "node:assert/strict";
import { evaluateFinancePayoutReleaseReadiness } from "./financePayoutReleaseReadinessPolicy.mjs";

const input = (overrides = {}) => ({
  tenantId: "tenant-a", payoutId: "payout-1", partnerId: "partner-a",
  currency: "UGX", amountMinor: 250000,
  walletOwnershipVerified: true, walletDestinationAllowlisted: true,
  partnerAgreementActive: true, beneficiaryDueDiligenceVerified: true,
  sanctionsScreeningClear: true, jurisdictionPermitsPayout: true,
  taxTreatmentVerified: true, fundsAvailableAndReconciled: true,
  revenueAttributionVerified: true, roiCalculationApproved: true,
  periodCloseControlsSatisfied: true, disputeCheckClear: true,
  idempotencyReservationAvailable: true, auditChainWritable: true,
  approvalActorIds: ["finance-approver-a", "compliance-approver-b"],
  ...overrides,
});

test("allows controlled release readiness only when all finance and compliance gates pass", () => {
  const result = evaluateFinancePayoutReleaseReadiness(input());
  assert.equal(result.eligibleForControlledRelease, true);
  assert.deepEqual(result.blockers, []);
  assert.equal(result.distinctApprovalCount, 2);
  assert.equal(result.paymentQueued, false);
  assert.equal(result.paymentSigned, false);
  assert.equal(result.paymentSent, false);
  assert.equal(result.walletDebited, false);
  assert.equal(result.explicitReleaseCommandRequired, true);
});

test("reports every failed gate and does not expose financial destination data", () => {
  const result = evaluateFinancePayoutReleaseReadiness(input({
    walletOwnershipVerified: false, sanctionsScreeningClear: false,
    fundsAvailableAndReconciled: false, taxTreatmentVerified: false,
    approvalActorIds: ["finance-approver-a"],
  }));
  assert.equal(result.eligibleForControlledRelease, false);
  assert.ok(result.blockers.includes("wallet_ownership_verified"));
  assert.ok(result.blockers.includes("sanctions_screening_clear"));
  assert.ok(result.blockers.includes("funds_available_and_reconciled"));
  assert.ok(result.blockers.includes("tax_treatment_verified"));
  assert.ok(result.blockers.includes("independent_dual_approval_missing"));
  assert.equal(Object.hasOwn(result, "walletAddress"), false);
  assert.equal(Object.hasOwn(result, "accountNumber"), false);
});

test("rejects malformed identifiers, currency and amount", () => {
  assert.throws(() => evaluateFinancePayoutReleaseReadiness(input({ amountMinor: 0 })), /AMOUNT_OR_ID_INVALID/);
  assert.throws(() => evaluateFinancePayoutReleaseReadiness(input({ amountMinor: 1.2 })), /AMOUNT_OR_ID_INVALID/);
  assert.throws(() => evaluateFinancePayoutReleaseReadiness(input({ currency: "XXX" })), /AMOUNT_OR_ID_INVALID/);
});

test("rejects unknown fields and accessor properties without invoking getters", () => {
  assert.throws(() => evaluateFinancePayoutReleaseReadiness(input({ secret: "not-allowed" })), /INPUT_INVALID/);
  const hostile = input();
  let reads = 0;
  Object.defineProperty(hostile, "sanctionsScreeningClear", {
    enumerable: true, get() { reads += 1; return true; },
  });
  assert.throws(() => evaluateFinancePayoutReleaseReadiness(hostile), /INPUT_INVALID/);
  assert.equal(reads, 0);
});

test("rejects accessor-bearing approval identity arrays", () => {
  const hostile = input();
  let reads = 0;
  Object.defineProperty(hostile.approvalActorIds, "0", {
    enumerable: true, configurable: true, get() { reads += 1; return "finance-approver-a"; },
  });
  assert.throws(() => evaluateFinancePayoutReleaseReadiness(hostile), /APPROVERS_INVALID/);
  assert.equal(reads, 0);
});

test("reports zero approvers as a dual-control blocker instead of throwing", () => {
  const result = evaluateFinancePayoutReleaseReadiness(input({ approvalActorIds: [] }));
  assert.equal(result.eligibleForControlledRelease, false);
  assert.equal(result.distinctApprovalCount, 0);
  assert.ok(result.blockers.includes("independent_dual_approval_missing"));
});

test("repeated approval identities cannot satisfy independent dual control", () => {
  for (const approvalActorIds of [
    ["finance-approver-a", "finance-approver-a"],
    ["finance-approver-a", "finance-approver-a", "finance-approver-a"],
  ]) {
    const result = evaluateFinancePayoutReleaseReadiness(input({ approvalActorIds }));
    assert.equal(result.eligibleForControlledRelease, false);
    assert.equal(result.distinctApprovalCount, 1);
    assert.ok(result.blockers.includes("independent_dual_approval_missing"));
    assert.equal(result.paymentQueued, false);
    assert.equal(result.paymentSent, false);
    assert.equal(result.walletDebited, false);
  }
});
