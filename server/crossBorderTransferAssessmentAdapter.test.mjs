import test from "node:test";
import assert from "node:assert/strict";
import { assertCrossBorderTransferAuthorized } from "./crossBorderTransferPolicy.mjs";
import { toCrossBorderTransferPolicyAssessment } from "./crossBorderTransferAssessmentAdapter.mjs";

const snapshot = () => ({
  id: "assessment-01",
  status: "approved",
  tenantId: "tenant-01",
  originCountry: "UG",
  destinationCountry: "KE",
  recipientId: "mail-processor-01",
  purpose: "Transactional member notifications",
  dataCategories: ["contact-details"],
  processorIds: ["mail-provider-01"],
  instrument: "standard-contractual-clauses",
  governingRegime: "UG_DPPA_2019_REG_2021",
  legalRuleSetVersion: "2021-REG-30",
  legalAssessmentId: "legal-01",
  recipientContractId: "contract-01",
  securityAssessmentId: "security-01",
  approvedBy: "privacy-officer-01",
  approvedAt: "2026-12-01T00:00:00.000Z",
  expiresAt: "2027-12-01T00:00:00.000Z",
  onwardTransfersApproved: true,
  onwardTransfers: [],
  securityControlsVerified: true,
  highRisk: false,
});
const proposal = () => ({
  tenantId: "tenant-01",
  originCountry: "UG",
  destinationCountry: "KE",
  recipientId: "mail-processor-01",
  purpose: "Transactional member notifications",
  dataCategories: ["contact-details"],
  processorIds: ["mail-provider-01"],
});
const context = () => ({
  actorTenantId: "tenant-01",
  authenticatedActorId: "worker-01",
  now: "2026-12-22T12:00:00.000Z",
});

test("maps the persisted assessment shape into the existing fail-closed policy contract", () => {
  const mapped = toCrossBorderTransferPolicyAssessment(snapshot());
  assert.equal(assertCrossBorderTransferAuthorized(proposal(), mapped, context()).authorized, true);
  assert.equal(Object.isFrozen(mapped), true);
});

test("maps nested consent evidence and revocation into the policy contract", () => {
  const value = snapshot();
  value.instrument = "explicit-consent";
  value.consent = {
    status: "valid",
    scope: "cross-border-transfer",
    recordId: "consent-01",
    noticeVersion: "notice-2026-12",
    capturedAt: "2026-12-01T00:00:00.000Z",
  };
  const mapped = toCrossBorderTransferPolicyAssessment(value);
  assert.equal(assertCrossBorderTransferAuthorized(proposal(), mapped, context()).authorized, true);
  value.consent.status = "revoked";
  value.consent.revokedAt = "2026-12-02T00:00:00.000Z";
  value.consent.revokedBy = "privacy-officer-01";
  assert.throws(
    () => assertCrossBorderTransferAuthorized(proposal(), toCrossBorderTransferPolicyAssessment(value), context()),
    /TRANSFER_CONSENT_NOT_VALID_FOR_APPROVAL/,
  );
});

test("rejects malformed, accessor-backed and incomplete persisted snapshots", () => {
  const accessor = snapshot();
  Object.defineProperty(accessor, "tenantId", { enumerable: true, get() { throw new Error("must not execute"); } });
  assert.throws(() => toCrossBorderTransferPolicyAssessment(accessor), /INVALID_TRANSFER_ASSESSMENT_SNAPSHOT/);
  const missingRegime = snapshot();
  delete missingRegime.governingRegime;
  assert.throws(() => toCrossBorderTransferPolicyAssessment(missingRegime), /TRANSFER_ASSESSMENT_SNAPSHOT_FIELDS_INVALID/);
  const incomplete = snapshot();
  delete incomplete.securityAssessmentId;
  assert.throws(() => toCrossBorderTransferPolicyAssessment(incomplete), /TRANSFER_ASSESSMENT_SNAPSHOT_FIELDS_INVALID/);
  assert.throws(() => toCrossBorderTransferPolicyAssessment(Object.create(snapshot())), /INVALID_TRANSFER_ASSESSMENT_SNAPSHOT/);
});

test("rejects duplicate or malformed processor and data-category arrays", () => {
  const duplicate = snapshot();
  duplicate.dataCategories = ["contact-details", "contact-details"];
  assert.throws(() => toCrossBorderTransferPolicyAssessment(duplicate), /DUPLICATE_DATA_CATEGORY/);
  const malformed = snapshot();
  malformed.processorIds = ["mail-provider-01", " "];
  assert.throws(() => toCrossBorderTransferPolicyAssessment(malformed), /INVALID_PROCESSOR_ID/);
});

test("requires approved DPIA for high-risk assessments through the policy gate", () => {
  const value = snapshot();
  value.highRisk = true;
  value.dpiaStatus = "draft";
  assert.throws(
    () => assertCrossBorderTransferAuthorized(proposal(), toCrossBorderTransferPolicyAssessment(value), context()),
    /TRANSFER_DPIA_NOT_APPROVED/,
  );
});

test("rejects custom and symbol properties on assessment arrays", () => {
  const custom = snapshot();
  custom.dataCategories = ["contact-details"];
  custom.dataCategories.extra = "identity-document";
  assert.throws(() => toCrossBorderTransferPolicyAssessment(custom), /INVALID_DATA_CATEGORY/);

  const symbol = snapshot();
  symbol.processorIds = ["mail-provider-01"];
  symbol.processorIds[Symbol("untrusted")] = "other-provider";
  assert.throws(() => toCrossBorderTransferPolicyAssessment(symbol), /INVALID_PROCESSOR_ID/);
});

test("rejects unknown top-level and nested consent fields in persisted snapshots", () => {
  const extraTopLevel = snapshot();
  extraTopLevel.unreviewedDestinationOverride = "US";
  assert.throws(() => toCrossBorderTransferPolicyAssessment(extraTopLevel), /TRANSFER_ASSESSMENT_SNAPSHOT_FIELDS_INVALID/);

  const extraConsent = snapshot();
  extraConsent.instrument = "explicit-consent";
  extraConsent.consent = {
    status: "valid",
    scope: "cross-border-transfer",
    recordId: "consent-01",
    noticeVersion: "notice-2026-12",
    capturedAt: "2026-12-01T00:00:00.000Z",
    approvedByClient: "spoofed-reviewer",
  };
  assert.throws(() => toCrossBorderTransferPolicyAssessment(extraConsent), /INVALID_CONSENT/);
});


test("requires persisted onward-transfer edges and validates their independent evidence", () => {
  const missing = snapshot();
  delete missing.onwardTransfers;
  assert.throws(() => toCrossBorderTransferPolicyAssessment(missing), /TRANSFER_ASSESSMENT_SNAPSHOT_FIELDS_INVALID/);

  const invalidEdge = snapshot();
  invalidEdge.onwardTransfers = [{
    destinationCountry: "US",
    recipientId: "ai-subprocessor-01",
    instrument: "adequacy",
    legalBasis: "unverified",
    legalRuleSetVersion: "2026-01",
    approvedBy: "privacy-officer-01",
    approvedAt: "2026-12-01T00:00:00.000Z",
    requiresExplicitConsent: false,
  }];
  assert.throws(() => toCrossBorderTransferPolicyAssessment(invalidEdge), /ONWARD_TRANSFER_EDGE_EVIDENCE_INCOMPLETE/);

  const validEdge = snapshot();
  validEdge.onwardTransfers = [{
    destinationCountry: "US",
    recipientId: "ai-subprocessor-01",
    instrument: "approved-transfer-instrument",
    legalBasis: "documented statutory transfer route",
    legalRuleSetVersion: "2026-12",
    safeguardEvidenceId: "safeguard-01",
    approvedBy: "privacy-officer-02",
    approvedAt: "2026-12-01T00:00:00.000Z",
    requiresExplicitConsent: false,
  }];
  const mapped = toCrossBorderTransferPolicyAssessment(validEdge);
  assert.equal(mapped.onwardTransfersApproved, true);
  assert.equal(assertCrossBorderTransferAuthorized(proposal(), mapped, context()).authorized, true);
});

test("rejects accessor-backed and custom-property onward-transfer edge arrays", () => {
  const accessor = snapshot();
  const edge = {
    destinationCountry: "US",
    recipientId: "ai-subprocessor-01",
    instrument: "approved-transfer-instrument",
    legalBasis: "documented statutory transfer route",
    legalRuleSetVersion: "2026-12",
    safeguardEvidenceId: "safeguard-01",
    approvedBy: "privacy-officer-02",
    approvedAt: "2026-12-01T00:00:00.000Z",
    requiresExplicitConsent: false,
  };
  Object.defineProperty(edge, "recipientId", { enumerable: true, get() { throw new Error("getter invoked"); } });
  accessor.onwardTransfers = [edge];
  assert.throws(() => toCrossBorderTransferPolicyAssessment(accessor), /ONWARD_TRANSFER/);

  const custom = snapshot();
  custom.onwardTransfers = [];
  custom.onwardTransfers.extra = "unreviewed";
  assert.throws(() => toCrossBorderTransferPolicyAssessment(custom), /ONWARD_TRANSFER_EDGES_INVALID/);
});


test("rejects consent captured after assessment approval at the persisted adapter boundary", () => {
  const value = snapshot();
  value.instrument = "explicit-consent";
  value.consent = {
    status: "valid",
    scope: "cross-border-transfer",
    recordId: "consent-late",
    noticeVersion: "notice-2026-12",
    capturedAt: "2026-12-03T00:00:00.000Z",
  };
  assert.throws(() => toCrossBorderTransferPolicyAssessment(value), /TRANSFER_CONSENT_CAPTURED_AFTER_APPROVAL/);
});

test("requires complete revocation evidence in persisted consent snapshots", () => {
  const value = snapshot();
  value.instrument = "explicit-consent";
  value.consent = {
    status: "revoked",
    scope: "cross-border-transfer",
    recordId: "consent-revoked",
    noticeVersion: "notice-2026-12",
    capturedAt: "2026-12-01T00:00:00.000Z",
  };
  assert.throws(() => toCrossBorderTransferPolicyAssessment(value), /TRANSFER_CONSENT_REVOCATION_EVIDENCE_INCOMPLETE/);

  value.consent.revokedAt = "2026-12-04T00:00:00.000Z";
  value.consent.revokedBy = "privacy-officer-01";
  value.status = "revoked";
  const mapped = toCrossBorderTransferPolicyAssessment(value);
  assert.equal(mapped.consentStatus, "revoked");
  assert.throws(() => assertCrossBorderTransferAuthorized(proposal(), mapped, context()), /TRANSFER_ASSESSMENT_NOT_APPROVED/);
});

test("rejects object-coerced revocation identities without invoking conversion hooks", () => {
  const value = snapshot();
  value.instrument = "explicit-consent";
  let conversionInvoked = false;
  value.consent = {
    status: "revoked",
    scope: "cross-border-transfer",
    recordId: "consent-coercion",
    noticeVersion: "notice-2026-12",
    capturedAt: "2026-12-01T00:00:00.000Z",
    revokedAt: "2026-12-04T00:00:00.000Z",
    revokedBy: {
      toString() {
        conversionInvoked = true;
        return "privacy-officer-01";
      },
    },
  };
  assert.throws(
    () => toCrossBorderTransferPolicyAssessment(value),
    /INVALID_CONSENT_REVOKED_BY/,
  );
  assert.equal(conversionInvoked, false);
});


test("normalizes hostile and revoked record reflection at the transfer adapter boundary", () => {
  const hostileKeys = new Proxy(snapshot(), { ownKeys() { throw new Error("ownKeys trap"); } });
  assert.throws(() => toCrossBorderTransferPolicyAssessment(hostileKeys), /INVALID_TRANSFER_ASSESSMENT_SNAPSHOT/);

  const hostilePrototype = new Proxy(snapshot(), { getPrototypeOf() { throw new Error("prototype trap"); } });
  assert.throws(() => toCrossBorderTransferPolicyAssessment(hostilePrototype), /INVALID_TRANSFER_ASSESSMENT_SNAPSHOT/);

  const revoked = Proxy.revocable(snapshot(), {});
  revoked.revoke();
  assert.throws(() => toCrossBorderTransferPolicyAssessment(revoked.proxy), /INVALID_TRANSFER_ASSESSMENT_SNAPSHOT/);
});

test("snapshots assessment and consent records without invoking caller-controlled getters", () => {
  let reads = 0;
  const value = new Proxy(snapshot(), { get() { reads += 1; throw new Error("get trap invoked"); } });
  const mapped = toCrossBorderTransferPolicyAssessment(value);
  assert.equal(mapped.tenantId, "tenant-01");
  assert.equal(reads, 0);

  const consentValue = snapshot();
  consentValue.instrument = "explicit-consent";
  consentValue.consent = new Proxy({
    status: "valid",
    scope: "cross-border-transfer",
    recordId: "consent-01",
    noticeVersion: "notice-2026-12",
    capturedAt: "2026-12-01T00:00:00.000Z",
  }, { get() { reads += 1; throw new Error("consent get trap invoked"); } });
  assert.equal(toCrossBorderTransferPolicyAssessment(consentValue).consentStatus, "valid");
  assert.equal(reads, 0);
});

test("normalizes hostile and revoked processor/category array reflection", () => {
  const hostileKeys = snapshot();
  hostileKeys.processorIds = new Proxy(["mail-provider-01"], { ownKeys() { throw new Error("array ownKeys trap"); } });
  assert.throws(() => toCrossBorderTransferPolicyAssessment(hostileKeys), /INVALID_PROCESSOR_ID/);

  const hostilePrototype = snapshot();
  hostilePrototype.dataCategories = new Proxy(["contact-details"], { getPrototypeOf() { throw new Error("array prototype trap"); } });
  assert.throws(() => toCrossBorderTransferPolicyAssessment(hostilePrototype), /INVALID_DATA_CATEGORY/);

  const revoked = Proxy.revocable(["mail-provider-01"], {});
  revoked.revoke();
  const revokedArray = snapshot();
  revokedArray.processorIds = revoked.proxy;
  assert.throws(() => toCrossBorderTransferPolicyAssessment(revokedArray), /INVALID_PROCESSOR_ID/);
});

test("snapshots processor and category arrays without invoking get traps", () => {
  let reads = 0;
  const value = snapshot();
  value.processorIds = new Proxy(["mail-provider-01"], { get() { reads += 1; throw new Error("array get trap invoked"); } });
  value.dataCategories = new Proxy(["contact-details"], { get() { reads += 1; throw new Error("array get trap invoked"); } });
  const mapped = toCrossBorderTransferPolicyAssessment(value);
  assert.deepEqual(mapped.processorIds, ["mail-provider-01"]);
  assert.deepEqual(mapped.dataCategories, ["contact-details"]);
  assert.equal(reads, 0);
});


test("normalizes hostile thrown Proxy values in processor and category array validation", () => {
  let thrownReads = 0;
  const hostileThrown = new Proxy({}, {
    get() { thrownReads += 1; throw new Error("thrown value get trap"); },
    getPrototypeOf() { thrownReads += 1; throw new Error("thrown value prototype trap"); },
  });
  for (const trap of ["ownKeys", "getPrototypeOf", "getOwnPropertyDescriptor"]) {
    const value = snapshot();
    value.processorIds = new Proxy(["mail-provider-01"], { [trap]() { throw hostileThrown; } });
    assert.throws(() => toCrossBorderTransferPolicyAssessment(value), /INVALID_PROCESSOR_ID/);
  }
  const duplicate = snapshot();
  duplicate.processorIds = ["mail-provider-01", "mail-provider-01"];
  assert.throws(() => toCrossBorderTransferPolicyAssessment(duplicate), /DUPLICATE_PROCESSOR_ID/);
  assert.equal(thrownReads, 0);
});


test("uses the immutable top-level descriptor snapshot for every assessment read", () => {
  const target = snapshot();
  let tenantDescriptorReads = 0;
  const changing = new Proxy(target, {
    getOwnPropertyDescriptor(object, key) {
      const descriptor = Reflect.getOwnPropertyDescriptor(object, key);
      if (key === "tenantId" && descriptor) {
        tenantDescriptorReads += 1;
        return { ...descriptor, value: tenantDescriptorReads === 1 ? "tenant-01" : "attacker-tenant" };
      }
      return descriptor;
    },
  });

  const mapped = toCrossBorderTransferPolicyAssessment(changing);
  assert.equal(mapped.tenantId, "tenant-01");
  assert.equal(tenantDescriptorReads, 1);
});

test("uses the immutable nested-consent descriptor snapshot for every consent read", () => {
  const value = snapshot();
  value.instrument = "explicit-consent";
  const target = {
    status: "valid",
    scope: "cross-border-transfer",
    recordId: "consent-01",
    noticeVersion: "notice-2026-12",
    capturedAt: "2026-12-01T00:00:00.000Z",
  };
  let statusDescriptorReads = 0;
  value.consent = new Proxy(target, {
    getOwnPropertyDescriptor(object, key) {
      const descriptor = Reflect.getOwnPropertyDescriptor(object, key);
      if (key === "status" && descriptor) {
        statusDescriptorReads += 1;
        return { ...descriptor, value: statusDescriptorReads === 1 ? "valid" : "revoked" };
      }
      return descriptor;
    },
  });

  const mapped = toCrossBorderTransferPolicyAssessment(value);
  assert.equal(mapped.consentStatus, "valid");
  assert.equal(statusDescriptorReads, 1);
});


test("snapshots onward-transfer arrays before validation and count checks", () => {
  const value = snapshot();
  let lengthReads = 0;
  const target = [];
  const changingEdges = new Proxy(target, {
    get(object, key, receiver) {
      if (key === "length") {
        lengthReads += 1;
        if (lengthReads > 1) throw new Error("untrusted length read");
      }
      return Reflect.get(object, key, receiver);
    },
  });
  value.onwardTransfers = changingEdges;
  const mapped = toCrossBorderTransferPolicyAssessment(value);
  assert.equal(mapped.onwardTransfersApproved, true);
  assert.equal(lengthReads, 0);
});

test("rejects hostile onward-transfer array reflection with a stable fail-closed error", () => {
  const value = snapshot();
  value.onwardTransfers = new Proxy([], {
    ownKeys() { throw new Error("hostile ownKeys"); },
  });
  assert.throws(
    () => toCrossBorderTransferPolicyAssessment(value),
    /ONWARD_TRANSFER_EDGES_INVALID/,
  );
});
