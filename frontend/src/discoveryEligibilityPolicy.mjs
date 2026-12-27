const VISIBILITY = new Set(["private", "members", "same_chapter", "introduced_only"]);
const INVALID = Symbol("invalid-own-data-property");
function deny(reason) { return Object.freeze({ eligible: false, reason }); }

function isPlainRecord(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  } catch {
    return false;
  }
}

function ownDataValue(record, key) {
  try {
    const descriptor = Object.getOwnPropertyDescriptor(record, key);
    if (!descriptor) return undefined;
    if (!Object.hasOwn(descriptor, "value")) return INVALID;
    return descriptor.value;
  } catch {
    return INVALID;
  }
}

function readParticipant(record, fields) {
  if (!isPlainRecord(record)) return null;
  const result = Object.create(null);
  for (const field of fields) {
    const value = ownDataValue(record, field);
    if (
      value === INVALID || typeof value !== "string" || value.length === 0 ||
      value.length > 128 || value.trim() !== value ||
      [...value].some((character) => {
        const code = character.codePointAt(0);
        return code <= 31 || code === 127;
      })
    ) return null;
    result[field] = value;
  }
  return result;
}

function readContext(context) {
  if (!isPlainRecord(context)) return null;
  const required = [
    "viewerConsentActive",
    "candidateConsentActive",
    "viewerAgeEligible",
    "candidateAgeEligible",
    "viewerAgeVerified",
    "candidateAgeVerified",
    "countryServiceEnabled",
    "blockExists",
  ];
  const optional = [
    "crossTenantDiscoveryEnabled",
    "safetyHold",
    "sameChapter",
    "acceptedIntroductionExists",
    "excludedByMemberPreferences",
    "existingActiveIntroduction",
  ];
  const result = Object.create(null);
  for (const field of required) {
    const value = ownDataValue(context, field);
    if (value === INVALID || typeof value !== "boolean") return null;
    result[field] = value;
  }
  for (const field of optional) {
    const value = ownDataValue(context, field);
    if (value === INVALID || (value !== undefined && typeof value !== "boolean")) return null;
    result[field] = value === true;
  }
  return result;
}

/**
 * Evaluate discovery eligibility without inferring religion, ethnicity, health,
 * sexuality or other sensitive traits. Caller supplies trusted, already-derived
 * eligibility facts; this policy does not calculate age or decide legal basis.
 * Tenant, block, consent, country and safety facts must come from authenticated
 * server-side sources, never browser-supplied flags.
 *
 * Security boundary: all decision inputs must be plain records with own data
 * properties. Prototype-inherited values and accessors cannot grant eligibility.
 */
export function evaluateDiscoveryEligibility(viewer, candidate, context = {}) {
  const trustedViewer = readParticipant(viewer, ["id", "tenantId", "status"]);
  const trustedCandidate = readParticipant(candidate, ["id", "tenantId", "status", "visibility"]);
  if (!trustedViewer || !trustedCandidate) return deny("INVALID_PARTICIPANT");
  const trustedContext = readContext(context);
  if (!trustedContext) return deny("INVALID_CONTEXT");

  if (trustedViewer.id === trustedCandidate.id) return deny("SELF_DISCOVERY");
  if (trustedViewer.status !== "active" || trustedCandidate.status !== "published") return deny("PROFILE_NOT_ACTIVE");
  if (!VISIBILITY.has(trustedCandidate.visibility) || trustedCandidate.visibility === "private") return deny("PROFILE_NOT_VISIBLE");
  if (trustedViewer.tenantId !== trustedCandidate.tenantId && trustedContext.crossTenantDiscoveryEnabled !== true) return deny("TENANT_DISCOVERY_DISABLED");
  if (trustedContext.viewerConsentActive !== true || trustedContext.candidateConsentActive !== true) return deny("DISCOVERY_CONSENT_REQUIRED");
  if (trustedContext.viewerAgeEligible !== true || trustedContext.candidateAgeEligible !== true || trustedContext.viewerAgeVerified !== true || trustedContext.candidateAgeVerified !== true) return deny("AGE_ELIGIBILITY_UNVERIFIED");
  if (trustedContext.countryServiceEnabled !== true) return deny("COUNTRY_SERVICE_UNAVAILABLE");
  if (trustedContext.blockExists !== false) return deny("BLOCK_CHECK_NOT_CLEAR");
  if (trustedContext.safetyHold === true) return deny("SAFETY_HOLD");
  if (trustedCandidate.visibility === "same_chapter" && trustedContext.sameChapter !== true) return deny("CHAPTER_VISIBILITY_RESTRICTED");
  if (trustedCandidate.visibility === "introduced_only" && trustedContext.acceptedIntroductionExists !== true) return deny("INTRODUCTION_REQUIRED");
  if (trustedContext.excludedByMemberPreferences === true) return deny("MEMBER_PREFERENCE_EXCLUSION");
  if (trustedContext.existingActiveIntroduction === true) return deny("ACTIVE_INTRODUCTION_EXISTS");
  return Object.freeze({ eligible: true, reason: "ELIGIBLE", tenantId: trustedCandidate.tenantId, candidateId: trustedCandidate.id });
}
