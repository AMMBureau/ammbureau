import test from "node:test";
import assert from "node:assert/strict";
import { assertCrossBorderTransferAuthorized } from "./crossBorderTransferPolicy.mjs";

const proposal = () => ({
  tenantId: "tenant_uganda_01",
  originCountry: "UG",
  destinationCountry: "KE",
  recipientId: "processor_mail_01",
  purpose: "Transactional member notifications",
  dataCategories: ["contact-details"],
  processorIds: ["mail-provider-01"],
});
const assessment = () => ({
  id: "transfer-assessment-01",
  status: "approved",
  tenantId: "tenant_uganda_01",
  originCountry: "UG",
  destinationCountry: "KE",
  recipientId: "processor_mail_01",
  purpose: "Transactional member notifications",
  dataCategories: ["contact-details"],
  processorIds: ["mail-provider-01"],
  instrument: "standard-contractual-clauses",
  governingRegime: "UG_DPPA_2019_REG_2021",
  legalRuleSetVersion: "2021-REG-30",
  legalAssessmentId: "legal-review-01",
  recipientContractId: "contract-01",
  securityAssessmentId: "security-review-01",
  approvedBy: "privacy-officer-01",
  approvedAt: "2026-12-01T00:00:00.000Z",
  expiresAt: "2027-12-01T00:00:00.000Z",
  onwardTransfersApproved: true,
  securityControlsVerified: true,
  highRisk: false,
});
const context = () => ({
  actorTenantId: "tenant_uganda_01",
  authenticatedActorId: "transfer-worker-01",
  now: "2026-12-22T12:00:00.000Z",
});

test("authorizes only a currently approved, tenant- and recipient-scoped transfer", () => {
  const result = assertCrossBorderTransferAuthorized(proposal(), assessment(), context());
  assert.equal(result.authorized, true);
  assert.equal(result.destinationCountry, "KE");
  assert.equal(result.assessmentId, "transfer-assessment-01");
  assert.equal(result.governingRegime, "UG_DPPA_2019_REG_2021");
  assert.equal(result.legalRuleSetVersion, "2021-REG-30");
  assert.equal(Object.isFrozen(result), true);
});

test("requires explicit governing regime and legal rule-set version provenance", () => {
  const missingRegime = assessment(); delete missingRegime.governingRegime;
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), missingRegime, context()), /TRANSFER_ASSESSMENT_FIELDS_INVALID/);
  const missingVersion = assessment(); delete missingVersion.legalRuleSetVersion;
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), missingVersion, context()), /TRANSFER_ASSESSMENT_FIELDS_INVALID/);
  const malformed = assessment(); malformed.governingRegime = " ";
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), malformed, context()), /INVALID_GOVERNING_REGIME/);
});

test("accepts a separately recorded regulations-based approval instrument", () => {
  const value = assessment();
  value.instrument = "approved-transfer-regulations";
  const result = assertCrossBorderTransferAuthorized(proposal(), value, context());
  assert.equal(result.authorized, true);
  assert.equal(result.instrument, "approved-transfer-regulations");
});

test("fails closed when assessment is not approved", () => {
  const a = assessment(); a.status = "pending";
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), a, context()), /TRANSFER_ASSESSMENT_NOT_APPROVED/);
});

test("rejects cross-tenant or cross-recipient assessment reuse", () => {
  const a = assessment(); a.recipientId = "another-recipient";
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), a, context()), /TRANSFER_ASSESSMENT_SCOPE_MISMATCH/);
});

test("rejects categories and processors absent from the assessment", () => {
  const p = proposal(); p.dataCategories.push("identity-document");
  assert.throws(() => assertCrossBorderTransferAuthorized(p, assessment(), context()), /TRANSFER_DATA_CATEGORY_NOT_ASSESSED/);
  const p2 = proposal(); p2.processorIds.push("unreviewed-ai-provider");
  assert.throws(() => assertCrossBorderTransferAuthorized(p2, assessment(), context()), /TRANSFER_PROCESSOR_NOT_ASSESSED/);
});

test("rejects expired or future-dated approvals", () => {
  const a = assessment(); a.expiresAt = "2026-12-20T00:00:00.000Z";
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), a, context()), /TRANSFER_ASSESSMENT_EXPIRED_OR_NOT_YET_VALID/);
  const future = assessment(); future.approvedAt = "2026-12-23T00:00:00.000Z";
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), future, context()), /TRANSFER_ASSESSMENT_EXPIRED_OR_NOT_YET_VALID/);
});

test("requires onward-transfer approval and verified security controls", () => {
  const a = assessment(); a.onwardTransfersApproved = false;
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), a, context()), /ONWARD_TRANSFER_NOT_APPROVED/);
  const b = assessment(); b.securityControlsVerified = false;
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), b, context()), /TRANSFER_SECURITY_CONTROLS_UNVERIFIED/);
});

test("requires approved DPIA for high-risk transfers", () => {
  const a = assessment(); a.highRisk = true; a.dpiaStatus = "draft";
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), a, context()), /TRANSFER_DPIA_NOT_APPROVED/);
  a.dpiaStatus = "approved";
  assert.equal(assertCrossBorderTransferAuthorized(proposal(), a, context()).authorized, true);
});

test("requires valid, scoped and unrevoked consent when consent is the instrument", () => {
  const a = assessment();
  a.instrument = "explicit-consent";
  a.consentStatus = "valid";
  a.consentScope = "cross-border-transfer";
  a.consentRevoked = false;
  a.consentRecordId = "consent-01";
  a.consentNoticeVersion = "privacy-2026-12";
  a.consentCapturedAt = "2026-12-01T00:00:00.000Z";
  assert.equal(assertCrossBorderTransferAuthorized(proposal(), a, context()).authorized, true);
  a.consentRevoked = true;
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), a, context()), /TRANSFER_CONSENT_INVALID/);
  const futureConsent = assessment();
  futureConsent.instrument = "explicit-consent";
  futureConsent.consentStatus = "valid";
  futureConsent.consentScope = "cross-border-transfer";
  futureConsent.consentRevoked = false;
  futureConsent.consentRecordId = "consent-future";
  futureConsent.consentNoticeVersion = "privacy-2026-12";
  futureConsent.consentCapturedAt = "2026-12-23T00:00:00.000Z";
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), futureConsent, context()), /TRANSFER_CONSENT_CAPTURED_AFTER_APPROVAL/);
});

test("rejects tenant mismatch, missing executor identity and accessor-backed records", () => {
  const c = context(); c.actorTenantId = "other-tenant";
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), assessment(), c), /TRANSFER_ACTOR_TENANT_MISMATCH/);
  const missingActor = context(); delete missingActor.authenticatedActorId;
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), assessment(), missingActor), /TRANSFER_CONTEXT_FIELDS_INVALID/);
  const p = proposal();
  Object.defineProperty(p, "purpose", { enumerable: true, get() { throw new Error("getter invoked"); } });
  assert.throws(() => assertCrossBorderTransferAuthorized(p, assessment(), context()), /INVALID_TRANSFER_PROPOSAL/);
});

test("requires explicit consent evidence and own data fields", () => {
  const a = assessment();
  a.instrument = "explicit-consent";
  a.consentStatus = "valid";
  a.consentScope = "cross-border-transfer";
  a.consentRevoked = false;
  a.consentRecordId = "consent-01";
  a.consentNoticeVersion = "privacy-2026-12";
  a.consentCapturedAt = "2026-12-01T00:00:00.000Z";
  delete a.consentRecordId;
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), a, context()), /TRANSFER_CONSENT_EVIDENCE_INVALID/);
  const pollutedLike = Object.create({ tenantId: "tenant_uganda_01" });
  Object.assign(pollutedLike, proposal());
  assert.throws(() => assertCrossBorderTransferAuthorized(pollutedLike, assessment(), context()), /INVALID_TRANSFER_PROPOSAL/);
});

test("rejects unknown decision-record fields rather than silently ignoring them", () => {
  const p = proposal();
  p.unreviewedProcessorOverride = "other-provider";
  assert.throws(() => assertCrossBorderTransferAuthorized(p, assessment(), context()), /TRANSFER_PROPOSAL_FIELDS_INVALID/);

  const a = assessment();
  a.unreviewedDestinationOverride = "US";
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), a, context()), /TRANSFER_ASSESSMENT_FIELDS_INVALID/);

  const c = context();
  c.executorOverride = "client-supplied";
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), assessment(), c), /TRANSFER_CONTEXT_FIELDS_INVALID/);
});


test("rejects an explicitly supplied null, undefined or malformed clock instead of falling back", () => {
  for (const now of [null, undefined, "", "not-a-date", 0]) {
    assert.throws(
      () => assertCrossBorderTransferAuthorized(proposal(), assessment(), { ...context(), now }),
      /INVALID_NOW/,
    );
  }
  const omitted = { actorTenantId: "tenant_uganda_01", authenticatedActorId: "transfer-worker-01" };
  assert.equal(assertCrossBorderTransferAuthorized(proposal(), assessment(), omitted).authorized, true);
});


test("rejects sparse arrays and arrays with unreviewed own properties", () => {
  const sparseProposal = proposal();
  sparseProposal.dataCategories = new Array(1);
  assert.throws(
    () => assertCrossBorderTransferAuthorized(sparseProposal, assessment(), context()),
    /INVALID_DATA_CATEGORY/,
  );

  const customPropertyProposal = proposal();
  customPropertyProposal.processorIds.extra = "unreviewed-processor";
  assert.throws(
    () => assertCrossBorderTransferAuthorized(customPropertyProposal, assessment(), context()),
    /INVALID_PROCESSOR_ID/,
  );

  const symbolPropertyProposal = proposal();
  symbolPropertyProposal.dataCategories = ["contact-details"];
  symbolPropertyProposal.dataCategories[Symbol("unreviewed")] = "identity-document";
  assert.throws(
    () => assertCrossBorderTransferAuthorized(symbolPropertyProposal, assessment(), context()),
    /INVALID_DATA_CATEGORY/,
  );
});

test("rejects duplicate category and processor identifiers", () => {
  const duplicateCategory = proposal();
  duplicateCategory.dataCategories = ["contact-details", "contact-details"];
  assert.throws(
    () => assertCrossBorderTransferAuthorized(duplicateCategory, assessment(), context()),
    /DUPLICATE_DATA_CATEGORY/,
  );

  const duplicateProcessor = proposal();
  duplicateProcessor.processorIds = ["mail-provider-01", "mail-provider-01"];
  assert.throws(
    () => assertCrossBorderTransferAuthorized(duplicateProcessor, assessment(), context()),
    /DUPLICATE_PROCESSOR_ID/,
  );
});

test("snapshots Proxy records and category arrays without invoking get traps", () => {
  let reads = 0;
  const hostileProposal = new Proxy(proposal(), { get() { reads += 1; throw new Error("get trap invoked"); } });
  const hostileCategories = new Proxy(["contact-details"], { get() { reads += 1; throw new Error("array get trap invoked"); } });
  const p = { ...proposal(), dataCategories: hostileCategories };
  assert.equal(assertCrossBorderTransferAuthorized(hostileProposal, assessment(), context()).authorized, true);
  assert.equal(assertCrossBorderTransferAuthorized({ ...proposal(), dataCategories: hostileCategories }, assessment(), context()).authorized, true);
  assert.equal(reads, 0);
});


test("requires explicit consent to be captured no later than transfer assessment approval", () => {
  const lateConsent = assessment();
  lateConsent.instrument = "explicit-consent";
  lateConsent.consentStatus = "valid";
  lateConsent.consentScope = "cross-border-transfer";
  lateConsent.consentRevoked = false;
  lateConsent.consentRecordId = "consent-late";
  lateConsent.consentNoticeVersion = "privacy-2026-12";
  lateConsent.consentCapturedAt = "2026-12-02T00:00:00.000Z";

  assert.throws(
    () => assertCrossBorderTransferAuthorized(proposal(), lateConsent, context()),
    /TRANSFER_CONSENT_CAPTURED_AFTER_APPROVAL/,
  );
});


test("normalizes hostile Proxy trap errors without inspecting the thrown value", () => {
  const hostileThrown = new Proxy({}, {
    get() { throw new Error("thrown-value get trap must not run"); },
    getPrototypeOf() { throw new Error("thrown-value prototype trap must not run"); },
  });
  const hostileRecords = [
    new Proxy(proposal(), { getPrototypeOf() { throw hostileThrown; } }),
    new Proxy(proposal(), { ownKeys() { throw hostileThrown; } }),
    new Proxy(proposal(), { getOwnPropertyDescriptor() { throw hostileThrown; } }),
  ];
  for (const record of hostileRecords) {
    assert.throws(
      () => assertCrossBorderTransferAuthorized(record, assessment(), context()),
      /INVALID_TRANSFER_PROPOSAL/,
    );
  }
});

test("normalizes hostile category-array Proxy errors without inspecting the thrown value", () => {
  const hostileThrown = new Proxy({}, {
    get() { throw new Error("thrown-value get trap must not run"); },
    getPrototypeOf() { throw new Error("thrown-value prototype trap must not run"); },
  });
  const hostileArrays = [
    new Proxy(["contact-details"], { getPrototypeOf() { throw hostileThrown; } }),
    new Proxy(["contact-details"], { ownKeys() { throw hostileThrown; } }),
    new Proxy(["contact-details"], { getOwnPropertyDescriptor() { throw hostileThrown; } }),
  ];
  for (const dataCategories of hostileArrays) {
    const value = proposal();
    value.dataCategories = dataCategories;
    assert.throws(
      () => assertCrossBorderTransferAuthorized(value, assessment(), context()),
      /INVALID_DATA_CATEGORY/,
    );
  }
});


test("bounds proposal and assessed category/processor identifier arrays", () => {
  const oversizedCategories = proposal();
  oversizedCategories.dataCategories = Array.from({ length: 101 }, (_, index) => `category-${index}`);
  assert.throws(
    () => assertCrossBorderTransferAuthorized(oversizedCategories, assessment(), context()),
    /INVALID_DATA_CATEGORY/,
  );

  const oversizedProcessors = proposal();
  oversizedProcessors.processorIds = Array.from({ length: 101 }, (_, index) => `processor-${index}`);
  assert.throws(
    () => assertCrossBorderTransferAuthorized(oversizedProcessors, assessment(), context()),
    /INVALID_PROCESSOR_ID/,
  );

  const oversizedAssessment = assessment();
  oversizedAssessment.dataCategories = Array.from({ length: 101 }, (_, index) => `category-${index}`);
  assert.throws(
    () => assertCrossBorderTransferAuthorized(proposal(), oversizedAssessment, context()),
    /INVALID_ASSESSED_DATA_CATEGORY/,
  );
});
