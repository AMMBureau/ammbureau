const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const STATES = new Set(["draft", "under_review", "approved", "signed", "active", "fulfilled", "expired", "terminated"]);
const EDGES = new Map([
  ["draft", new Set(["under_review", "terminated"])],
  ["under_review", new Set(["draft", "approved", "terminated"])],
  ["approved", new Set(["signed", "terminated"])],
  ["signed", new Set(["active", "terminated"])],
  ["active", new Set(["fulfilled", "expired", "terminated"])],
  ["fulfilled", new Set()],
  ["expired", new Set()],
  ["terminated", new Set()],
]);
const KEYS = ["agreementId", "tenantId", "partnerId", "fromState", "toState", "version", "expectedVersion", "actorId", "governanceDecisionId", "counterpartySignatureRef", "evidenceRef", "reasonCode"];

function snapshot(input) {
  try {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("FMP_AGREEMENT_TRANSITION_INVALID");
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) throw new TypeError("FMP_AGREEMENT_TRANSITION_INVALID");
    const keys = Reflect.ownKeys(input);
    if (keys.length !== KEYS.length || keys.some(key => typeof key !== "string" || !KEYS.includes(key))) {
      throw new TypeError("FMP_AGREEMENT_TRANSITION_INVALID");
    }
    const value = Object.create(null);
    for (const key of KEYS) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new TypeError("FMP_AGREEMENT_TRANSITION_INVALID");
      }
      value[key] = descriptor.value;
    }
    return value;
  } catch {
    throw new TypeError("FMP_AGREEMENT_TRANSITION_INVALID");
  }
}

function identifier(value, code) {
  if (typeof value !== "string" || !ID.test(value)) throw new TypeError(code);
  return value;
}

/**
 * Pure guard for a single agreement lifecycle edge. The caller must still
 * authenticate/authorize the actor, atomically compare-and-set the version,
 * persist evidence and audit records, and enforce jurisdiction-specific review.
 */
export function assertFmpAgreementTransition(input) {
  const v = snapshot(input);
  for (const key of ["agreementId", "tenantId", "partnerId", "actorId"]) {
    identifier(v[key], "FMP_AGREEMENT_TRANSITION_REFERENCE_INVALID");
  }
  if (!STATES.has(v.fromState) || !STATES.has(v.toState)) {
    throw new TypeError("FMP_AGREEMENT_TRANSITION_STATE_INVALID");
  }
  if (!Number.isSafeInteger(v.version) || v.version < 1 ||
      !Number.isSafeInteger(v.expectedVersion) || v.expectedVersion < 1) {
    throw new TypeError("FMP_AGREEMENT_TRANSITION_VERSION_INVALID");
  }
  if (v.version !== v.expectedVersion) throw new Error("FMP_AGREEMENT_VERSION_CONFLICT");
  if (!EDGES.get(v.fromState).has(v.toState)) throw new Error("FMP_AGREEMENT_TRANSITION_FORBIDDEN");

  for (const key of ["governanceDecisionId", "counterpartySignatureRef", "evidenceRef", "reasonCode"]) {
    if (v[key] !== null) identifier(v[key], "FMP_AGREEMENT_TRANSITION_EVIDENCE_INVALID");
  }
  if (v.toState === "draft" && !v.reasonCode) throw new Error("FMP_AGREEMENT_REOPEN_REASON_REQUIRED");
  if (["approved", "signed", "active"].includes(v.toState) && !v.governanceDecisionId) {
    throw new Error("FMP_AGREEMENT_GOVERNANCE_DECISION_REQUIRED");
  }
  if (v.toState === "signed" && !v.counterpartySignatureRef) {
    throw new Error("FMP_AGREEMENT_COUNTERPARTY_SIGNATURE_REQUIRED");
  }
  if (["active", "fulfilled"].includes(v.toState) && !v.evidenceRef) {
    throw new Error("FMP_AGREEMENT_STATE_EVIDENCE_REQUIRED");
  }
  if (["expired", "terminated"].includes(v.toState) && !v.reasonCode) {
    throw new Error("FMP_AGREEMENT_TERMINAL_REASON_REQUIRED");
  }
  return Object.freeze({
    agreementId: v.agreementId,
    tenantId: v.tenantId,
    partnerId: v.partnerId,
    fromState: v.fromState,
    toState: v.toState,
    version: v.version,
    expectedVersion: v.expectedVersion,
    actorId: v.actorId,
    governanceDecisionId: v.governanceDecisionId,
    counterpartySignatureRef: v.counterpartySignatureRef,
    evidenceRef: v.evidenceRef,
    reasonCode: v.reasonCode,
    persistenceRequired: true,
    auditRequired: true,
    applied: false,
  });
}
