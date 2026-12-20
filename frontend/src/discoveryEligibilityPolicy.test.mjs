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
