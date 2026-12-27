import test from "node:test";
import assert from "node:assert/strict";
import { evaluateDiscoveryEligibility } from "./discoveryEligibilityPolicy.mjs";
const viewer = { id: "viewer-1", tenantId: "tenant-1", status: "active" };
const candidate = { id: "candidate-1", tenantId: "tenant-1", status: "published", visibility: "members" };
const context = { viewerConsentActive: true, candidateConsentActive: true, viewerAgeEligible: true, candidateAgeEligible: true, viewerAgeVerified: true, candidateAgeVerified: true, countryServiceEnabled: true, blockExists: false, safetyHold: false };
test("eligible member candidates require both participants and country policy gates", () => {
  const result = evaluateDiscoveryEligibility(viewer, candidate, context);
  assert.equal(result.eligible, true);
  assert.equal(result.reason, "ELIGIBLE");
});
test("discovery fails closed on consent, age, blocks, safety and tenant boundaries", () => {
  assert.equal(evaluateDiscoveryEligibility(viewer, candidate, { ...context, candidateConsentActive: false }).reason, "DISCOVERY_CONSENT_REQUIRED");
  assert.equal(evaluateDiscoveryEligibility(viewer, candidate, { ...context, candidateAgeVerified: false }).reason, "AGE_ELIGIBILITY_UNVERIFIED");
  assert.equal(evaluateDiscoveryEligibility(viewer, candidate, { ...context, blockExists: true }).reason, "BLOCK_CHECK_NOT_CLEAR");
  assert.equal(evaluateDiscoveryEligibility(viewer, candidate, { ...context, safetyHold: true }).reason, "SAFETY_HOLD");
  assert.equal(evaluateDiscoveryEligibility(viewer, { ...candidate, tenantId: "tenant-2" }, context).reason, "TENANT_DISCOVERY_DISABLED");
});
test("visibility modes and existing introduction states are enforced", () => {
  assert.equal(evaluateDiscoveryEligibility(viewer, { ...candidate, visibility: "private" }, context).reason, "PROFILE_NOT_VISIBLE");
  assert.equal(evaluateDiscoveryEligibility(viewer, { ...candidate, visibility: "same_chapter" }, context).reason, "CHAPTER_VISIBILITY_RESTRICTED");
  assert.equal(evaluateDiscoveryEligibility(viewer, { ...candidate, visibility: "introduced_only" }, context).reason, "INTRODUCTION_REQUIRED");
  assert.equal(evaluateDiscoveryEligibility(viewer, candidate, { ...context, existingActiveIntroduction: true }).reason, "ACTIVE_INTRODUCTION_EXISTS");
});
test("self-discovery and disabled country service are rejected", () => {
  assert.equal(evaluateDiscoveryEligibility(viewer, { ...candidate, id: "viewer-1" }, context).reason, "SELF_DISCOVERY");
  assert.equal(evaluateDiscoveryEligibility(viewer, candidate, { ...context, countryServiceEnabled: false }).reason, "COUNTRY_SERVICE_UNAVAILABLE");
});

test("inherited participant properties cannot establish identity, tenant or eligibility", () => {
  const inheritedViewer = Object.assign(Object.create({ id: viewer.id }), { tenantId: viewer.tenantId, status: viewer.status });
  const inheritedCandidate = Object.assign(Object.create({ visibility: candidate.visibility }), { id: candidate.id, tenantId: candidate.tenantId, status: candidate.status });
  assert.equal(evaluateDiscoveryEligibility(inheritedViewer, candidate, context).reason, "INVALID_PARTICIPANT");
  assert.equal(evaluateDiscoveryEligibility(viewer, inheritedCandidate, context).reason, "INVALID_PARTICIPANT");
});

test("inherited context flags cannot grant consent, age, country or block clearance", () => {
  const inherited = Object.assign(Object.create({
    viewerConsentActive: true,
    candidateConsentActive: true,
    viewerAgeEligible: true,
    candidateAgeEligible: true,
    viewerAgeVerified: true,
    candidateAgeVerified: true,
    countryServiceEnabled: true,
    blockExists: false,
  }), {});
  assert.equal(evaluateDiscoveryEligibility(viewer, candidate, inherited).reason, "INVALID_CONTEXT");
});

test("inherited optional context flags cannot enable cross-tenant or restricted discovery", () => {
  const inheritedCrossTenant = Object.assign(Object.create({ crossTenantDiscoveryEnabled: true }), context);
  assert.equal(evaluateDiscoveryEligibility(viewer, { ...candidate, tenantId: "tenant-2" }, inheritedCrossTenant).reason, "INVALID_CONTEXT");
  const inheritedChapter = Object.assign(Object.create({ sameChapter: true }), context);
  assert.equal(evaluateDiscoveryEligibility(viewer, { ...candidate, visibility: "same_chapter" }, inheritedChapter).reason, "INVALID_CONTEXT");
  const inheritedIntroduction = Object.assign(Object.create({ acceptedIntroductionExists: true }), context);
  assert.equal(evaluateDiscoveryEligibility(viewer, { ...candidate, visibility: "introduced_only" }, inheritedIntroduction).reason, "INVALID_CONTEXT");
});

test("accessor-backed decision inputs fail closed without invoking getters", () => {
  let calls = 0;
  const accessorViewer = {
    tenantId: viewer.tenantId,
    status: viewer.status,
    get id() { calls += 1; return viewer.id; },
  };
  const accessorContext = {
    ...context,
    get viewerConsentActive() { calls += 1; return true; },
  };
  assert.equal(evaluateDiscoveryEligibility(accessorViewer, candidate, context).reason, "INVALID_PARTICIPANT");
  assert.equal(evaluateDiscoveryEligibility(viewer, candidate, accessorContext).reason, "INVALID_CONTEXT");
  assert.equal(calls, 0);
});

test("class instances and malformed decision contexts are rejected", () => {
  class Participant {
    constructor(value) { Object.assign(this, value); }
  }
  assert.equal(evaluateDiscoveryEligibility(new Participant(viewer), candidate, context).reason, "INVALID_PARTICIPANT");
  assert.equal(evaluateDiscoveryEligibility(viewer, candidate, null).reason, "INVALID_CONTEXT");
  assert.equal(evaluateDiscoveryEligibility(viewer, candidate, { ...context, blockExists: "false" }).reason, "INVALID_CONTEXT");
});


test("hostile and revoked Proxy inputs fail closed without leaking inspection errors", () => {
  const hostileViewerHandlers = [
    { getPrototypeOf() { throw new Error("trap"); } },
    { getOwnPropertyDescriptor() { throw new Error("trap"); } },
  ];
  for (const handler of hostileViewerHandlers) {
    assert.equal(
      evaluateDiscoveryEligibility(new Proxy({ ...viewer }, handler), candidate, context).reason,
      "INVALID_PARTICIPANT",
    );
    assert.equal(
      evaluateDiscoveryEligibility(viewer, candidate, new Proxy({ ...context }, handler)).reason,
      "INVALID_CONTEXT",
    );
  }
  const revokedViewer = Proxy.revocable({ ...viewer }, {});
  revokedViewer.revoke();
  assert.equal(evaluateDiscoveryEligibility(revokedViewer.proxy, candidate, context).reason, "INVALID_PARTICIPANT");
  const revokedContext = Proxy.revocable({ ...context }, {});
  revokedContext.revoke();
  assert.equal(evaluateDiscoveryEligibility(viewer, candidate, revokedContext.proxy).reason, "INVALID_CONTEXT");
});

test("discovery participant identifiers, statuses and visibility reject padding, controls and oversized values", () => {
  for (const invalid of [" viewer-1", "viewer-1 ", "viewer" + String.fromCharCode(0) + "1", "x".repeat(129)]) {
    assert.equal(evaluateDiscoveryEligibility({ ...viewer, id: invalid }, candidate, context).reason, "INVALID_PARTICIPANT");
  }
  for (const invalid of [" tenant-1", "tenant-1 ", "tenant" + String.fromCharCode(127) + "1", "x".repeat(129)]) {
    assert.equal(evaluateDiscoveryEligibility(viewer, { ...candidate, tenantId: invalid }, context).reason, "INVALID_PARTICIPANT");
  }
  assert.equal(evaluateDiscoveryEligibility(viewer, { ...candidate, visibility: " members" }, context).reason, "INVALID_PARTICIPANT");
  assert.equal(evaluateDiscoveryEligibility(viewer, { ...candidate, status: "published" + String.fromCharCode(1) }, context).reason, "INVALID_PARTICIPANT");
});
