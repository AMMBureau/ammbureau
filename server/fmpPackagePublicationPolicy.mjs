const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const HASH = /^[a-f0-9]{64}$/;
const STATES = new Set(["draft", "approved", "published", "suspended", "retired"]);
const EDGES = new Map([
  ["draft", new Set(["approved"])],
  ["approved", new Set(["published", "draft"])],
  ["published", new Set(["suspended", "retired"])],
  ["suspended", new Set(["published", "retired"])],
  ["retired", new Set()],
]);
const DECISION_KEYS = ["tenantId", "packageId", "version", "termsHash", "fromState", "toState", "authorId", "reviewerId", "approverId", "jurisdictionDecisionId", "disclosureRef", "actorId", "reasonCode"];
const ACCEPTANCE_KEYS = ["tenantId", "packageId", "version", "termsHash", "packageState", "acceptedBy", "acceptedAt", "acceptanceEvidenceRef"];

function snapshot(input, keys, code) {
  try {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error();
    const proto = Object.getPrototypeOf(input);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const own = Reflect.ownKeys(input);
    if (own.length !== keys.length || own.some(key => typeof key !== "string" || !keys.includes(key))) throw new Error();
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}
function id(value, code) {
  if (typeof value !== "string" || !ID.test(value)) throw new TypeError(code);
  return value;
}
function timestamp(value, code) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z$/.test(value) ||
      !Number.isFinite(Date.parse(value)) || new Date(Date.parse(value)).toISOString() !== value) {
    throw new TypeError(code);
  }
  return value;
}

/**
 * Pure CP lifecycle guard. The caller must persist state, authorization,
 * evidence and audit atomically; this function never publishes or accepts funds.
 */
export function assertPackagePublicationTransition(input) {
  const value = snapshot(input, DECISION_KEYS, "FMP_CP_TRANSITION_INVALID");
  for (const key of ["tenantId", "packageId", "authorId", "reviewerId", "approverId", "actorId"]) {
    id(value[key], "FMP_CP_REFERENCE_INVALID");
  }
  if (!Number.isSafeInteger(value.version) || value.version < 1 ||
      typeof value.termsHash !== "string" || !HASH.test(value.termsHash)) {
    throw new TypeError("FMP_CP_TERMS_VERSION_INVALID");
  }
  if (!STATES.has(value.fromState) || !STATES.has(value.toState) ||
      !EDGES.get(value.fromState).has(value.toState)) throw new Error("FMP_CP_TRANSITION_FORBIDDEN");
  if (value.toState === "approved" || value.toState === "published") {
    if (new Set([value.authorId, value.reviewerId, value.approverId]).size !== 3) {
      throw new Error("FMP_CP_SEPARATION_OF_DUTIES_REQUIRED");
    }
    id(value.jurisdictionDecisionId, "FMP_CP_JURISDICTION_APPROVAL_REQUIRED");
    id(value.disclosureRef, "FMP_CP_DISCLOSURE_REQUIRED");
  }
  if (value.toState === "published" && value.actorId !== value.approverId) {
    throw new Error("FMP_CP_APPROVER_MUST_PUBLISH");
  }
  if (value.toState === "draft" && !value.reasonCode) throw new Error("FMP_CP_REOPEN_REASON_REQUIRED");
  if (["suspended", "retired"].includes(value.toState)) id(value.reasonCode, "FMP_CP_REASON_REQUIRED");
  if (value.reasonCode !== null && (typeof value.reasonCode !== "string" || !ID.test(value.reasonCode))) {
    throw new TypeError("FMP_CP_REASON_INVALID");
  }
  return Object.freeze({
    tenantId: value.tenantId, packageId: value.packageId, version: value.version,
    termsHash: value.termsHash, fromState: value.fromState, toState: value.toState,
    actorId: value.actorId, jurisdictionDecisionId: value.jurisdictionDecisionId,
    disclosureRef: value.disclosureRef, persistenceRequired: true, auditRequired: true,
    applied: false, fundsAccepted: false,
  });
}

/** Creates an immutable acceptance-intent snapshot; it is not a receipt or funds record. */
export function assertPackageAcceptanceSnapshot(input) {
  const value = snapshot(input, ACCEPTANCE_KEYS, "FMP_CP_ACCEPTANCE_INVALID");
  id(value.tenantId, "FMP_CP_REFERENCE_INVALID");
  id(value.packageId, "FMP_CP_REFERENCE_INVALID");
  id(value.acceptedBy, "FMP_CP_REFERENCE_INVALID");
  id(value.acceptanceEvidenceRef, "FMP_CP_ACCEPTANCE_EVIDENCE_REQUIRED");
  if (!Number.isSafeInteger(value.version) || value.version < 1 ||
      typeof value.termsHash !== "string" || !HASH.test(value.termsHash)) {
    throw new TypeError("FMP_CP_TERMS_VERSION_INVALID");
  }
  if (value.packageState !== "published") throw new Error("FMP_CP_PACKAGE_NOT_ACCEPTABLE");
  timestamp(value.acceptedAt, "FMP_CP_ACCEPTED_AT_INVALID");
  return Object.freeze({
    tenantId: value.tenantId, packageId: value.packageId, version: value.version,
    termsHash: value.termsHash, acceptedBy: value.acceptedBy, acceptedAt: value.acceptedAt,
    acceptanceEvidenceRef: value.acceptanceEvidenceRef, immutable: true,
    fundsAccepted: false, receiptIssued: false, entitlementCreated: false,
  });
}
