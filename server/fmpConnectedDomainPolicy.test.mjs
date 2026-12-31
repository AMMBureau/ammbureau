import test from "node:test";
import assert from "node:assert/strict";
import {
  validateFmpPartner,
  validateFmpAgreement,
  validateFmpFundingRecord,
  validateFmpRevenueAttribution,
  validateFmpGovernanceDecision,
  validateFmpWorkflowLinkage,
} from "./fmpConnectedDomainPolicy.mjs";

const partner = { partnerId:"partner-1", tenantId:"tenant-1", displayName:"Foundation A", stage:"approved", riskTier:"low", dueDiligenceComplete:true };
const agreement = { agreementId:"agreement-1", tenantId:"tenant-1", partnerId:"partner-1", packageId:"institutional-foundation-grant", version:1, state:"signed", governanceDecisionId:"decision-1" };
const funding = { fundingId:"funding-1", tenantId:"tenant-1", partnerId:"partner-1", agreementId:"agreement-1", fundingType:"grant", currency:"EUR", amountMinor:125000, restrictionCode:"education", evidenceRef:"evidence-1", status:"recorded" };

test("validates partner qualification and blocks approval without due diligence", () => {
  assert.equal(validateFmpPartner(partner).stage, "approved");
  assert.throws(() => validateFmpPartner({...partner, dueDiligenceComplete:false}), /FMP_PARTNER_DUE_DILIGENCE_REQUIRED/);
  assert.throws(() => validateFmpPartner({...partner, stage:"active", riskTier:"high"}), /FMP_PARTNER_HIGH_RISK_REVIEW_REQUIRED/);
});

test("requires governance evidence before agreement approval, signing or activation", () => {
  assert.equal(validateFmpAgreement(agreement).state, "signed");
  assert.throws(() => validateFmpAgreement({...agreement, governanceDecisionId:null}), /FMP_AGREEMENT_APPROVAL_REQUIRED/);
});

test("requires evidence for a funding record marked recorded", () => {
  assert.equal(validateFmpFundingRecord(funding).status, "recorded");
  assert.throws(() => validateFmpFundingRecord({...funding, evidenceRef:null}), /FMP_FUNDING_EVIDENCE_REQUIRED/);
});

test("revenue attribution computes net receipts without treating gross as distributable profit", () => {
  const result = validateFmpRevenueAttribution({
    attributionId:"rev-1", tenantId:"tenant-1", sourceRef:"invoice-1", costCentre:"programme-a",
    currency:"EUR", grossMinor:10000, refundMinor:1000, feeMinor:300, period:"2026-12",
  });
  assert.equal(result.eligibleNetMinor, 8700);
  assert.throws(() => validateFmpRevenueAttribution({
    attributionId:"rev-2", tenantId:"tenant-1", sourceRef:"invoice-2", costCentre:"programme-a",
    currency:"EUR", grossMinor:1000, refundMinor:900, feeMinor:200, period:"2026-12",
  }), /FMP_REVENUE_NET_NEGATIVE/);
});

test("requires independent dual control to release a governance hold", () => {
  const base = { decisionId:"decision-2", tenantId:"tenant-1", subjectType:"funding", subjectId:"funding-1", decision:"release_hold", actorId:"reviewer-1", reasonCode:"evidence_verified", secondApproverId:"reviewer-2" };
  assert.equal(validateFmpGovernanceDecision(base).decision, "release_hold");
  assert.throws(() => validateFmpGovernanceDecision({...base, secondApproverId:"reviewer-1"}), /FMP_GOVERNANCE_DUAL_CONTROL_REQUIRED/);
});

test("links partner, agreement and funding within one tenant", () => {
  const result = validateFmpWorkflowLinkage({partner, agreement, funding});
  assert.equal(result.fundingId, "funding-1");
  assert.equal(result.realFundsAccepted, false);
  assert.throws(() => validateFmpWorkflowLinkage({partner, agreement, funding:{...funding, tenantId:"tenant-2"}}), /FMP_TENANT_BOUNDARY_VIOLATION/);
  assert.throws(() => validateFmpWorkflowLinkage({partner:{...partner, stage:"prospect"}, agreement, funding}), /FMP_PARTNER_NOT_APPROVED/);
});


test("normalizes hostile proxy reflection failures to stable FMP validation errors", () => {
  const valid = {
    partnerId: "partner-1", tenantId: "tenant-1", displayName: "Foundation A",
    stage: "approved", riskTier: "low", dueDiligenceComplete: true,
  };
  const hostile = new Proxy(valid, {
    get() { throw new Error("get trap must not execute"); },
    getPrototypeOf() { throw new Error("prototype trap failure"); },
  });
  assert.throws(() => validateFmpPartner(hostile), {
    name: "TypeError", message: "FMP_PARTNER_INVALID",
  });

  let getterCalls = 0;
  const accessor = { ...valid };
  Object.defineProperty(accessor, "displayName", {
    enumerable: true, get() { getterCalls += 1; throw new Error("getter must not execute"); },
  });
  assert.throws(() => validateFmpPartner(accessor), /FMP_PARTNER_INVALID/);
  assert.equal(getterCalls, 0);

  const revoked = Proxy.revocable(valid, {});
  revoked.revoke();
  assert.throws(() => validateFmpPartner(revoked.proxy), {
    name: "TypeError", message: "FMP_PARTNER_INVALID",
  });
});

test("workflow linkage snapshots the top-level record and rejects hostile, accessor-backed and extra inputs", () => {
  const valid = { partner, agreement, funding };
  const hostile = new Proxy(valid, {
    get() { throw new Error("top-level get trap must not execute"); },
    ownKeys() { throw new Error("top-level ownKeys trap failure"); },
  });
  assert.throws(() => validateFmpWorkflowLinkage(hostile), {
    name: "TypeError", message: "FMP_WORKFLOW_INPUT_INVALID",
  });

  let getterCalls = 0;
  const accessor = { partner, agreement, funding };
  Object.defineProperty(accessor, "partner", {
    enumerable: true, get() { getterCalls += 1; throw new Error("getter must not execute"); },
  });
  assert.throws(() => validateFmpWorkflowLinkage(accessor), {
    name: "TypeError", message: "FMP_WORKFLOW_INPUT_INVALID",
  });
  assert.equal(getterCalls, 0);

  assert.throws(() => validateFmpWorkflowLinkage({ ...valid, extra: true }), {
    name: "TypeError", message: "FMP_WORKFLOW_INPUT_INVALID",
  });
  assert.throws(() => validateFmpWorkflowLinkage(Object.assign(Object.create({ partner }), {
    agreement, funding,
  })), {
    name: "TypeError", message: "FMP_WORKFLOW_INPUT_INVALID",
  });
});
