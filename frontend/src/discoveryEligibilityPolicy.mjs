const VISIBILITY = new Set(["private", "members", "same_chapter", "introduced_only"]);
function deny(reason) { return Object.freeze({ eligible: false, reason }); }

/**
 * Evaluate discovery eligibility without inferring religion, ethnicity, health,
 * sexuality or other sensitive traits. Caller supplies trusted, already-derived
 * eligibility facts; this policy does not calculate age or decide legal basis.
 * Tenant, block, consent, country and safety facts must come from authenticated
 * server-side sources, never browser-supplied flags.
 */
export function evaluateDiscoveryEligibility(viewer, candidate, context = {}) {
  if (!viewer || typeof viewer !== "object" || !candidate || typeof candidate !== "object") return deny("INVALID_PARTICIPANT");
  for (const [object, fields] of [[viewer, ["id", "tenantId", "status"]], [candidate, ["id", "tenantId", "status", "visibility"]]]) {
    for (const field of fields) if (typeof object[field] !== "string" || object[field].trim() === "") return deny("INVALID_PARTICIPANT");
  }
  if (viewer.id === candidate.id) return deny("SELF_DISCOVERY");
  if (viewer.status !== "active" || candidate.status !== "published") return deny("PROFILE_NOT_ACTIVE");
  if (!VISIBILITY.has(candidate.visibility) || candidate.visibility === "private") return deny("PROFILE_NOT_VISIBLE");
  if (viewer.tenantId !== candidate.tenantId && context.crossTenantDiscoveryEnabled !== true) return deny("TENANT_DISCOVERY_DISABLED");
  if (context.viewerConsentActive !== true || context.candidateConsentActive !== true) return deny("DISCOVERY_CONSENT_REQUIRED");
  if (context.viewerAgeEligible !== true || context.candidateAgeEligible !== true || context.viewerAgeVerified !== true || context.candidateAgeVerified !== true) return deny("AGE_ELIGIBILITY_UNVERIFIED");
  if (context.countryServiceEnabled !== true) return deny("COUNTRY_SERVICE_UNAVAILABLE");
  if (context.blockExists !== false) return deny("BLOCK_CHECK_NOT_CLEAR");
  if (context.safetyHold === true) return deny("SAFETY_HOLD");
  if (candidate.visibility === "same_chapter" && context.sameChapter !== true) return deny("CHAPTER_VISIBILITY_RESTRICTED");
  if (candidate.visibility === "introduced_only" && context.acceptedIntroductionExists !== true) return deny("INTRODUCTION_REQUIRED");
  if (context.excludedByMemberPreferences === true) return deny("MEMBER_PREFERENCE_EXCLUSION");
  if (context.existingActiveIntroduction === true) return deny("ACTIVE_INTRODUCTION_EXISTS");
  return Object.freeze({ eligible: true, reason: "ELIGIBLE", tenantId: candidate.tenantId, candidateId: candidate.id });
}
