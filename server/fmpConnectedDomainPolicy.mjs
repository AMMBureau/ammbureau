const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CURRENCY = /^[A-Z]{3}$/;
const PARTNER_STAGES = new Set(["prospect", "screening", "due_diligence", "approved", "active", "suspended", "rejected"]);
const AGREEMENT_STATES = new Set(["draft", "under_review", "approved", "signed", "active", "fulfilled", "expired", "terminated"]);
const FUNDING_TYPES = new Set(["donation", "grant", "sponsorship", "in_kind", "recoverable_grant"]);
const GOVERNANCE_DECISIONS = new Set(["approve", "reject", "request_changes", "suspend", "release_hold"]);

function record(input, keys, code) {
  try {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError(code);
    const proto = Object.getPrototypeOf(input);
    if (proto !== Object.prototype && proto !== null) throw new TypeError(code);
    const own = Reflect.ownKeys(input);
    if (own.length !== keys.length || own.some(k => typeof k !== "string" || !keys.includes(k))) throw new TypeError(code);
    const out = Object.create(null);
    for (const key of keys) {
      const d = Object.getOwnPropertyDescriptor(input, key);
      if (!d || !Object.hasOwn(d, "value") || !d.enumerable) throw new TypeError(code);
      out[key] = d.value;
    }
    return out;
  } catch {
    // Proxies can throw from prototype/key/descriptor traps. Normalize all hostile
    // reflection failures to the domain's stable validation error.
    throw new TypeError(code);
  }
}

function id(value, code) {
  if (typeof value !== "string" || !ID.test(value)) throw new TypeError(code);
  return value;
}

function text(value, code, max = 240) {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new TypeError(code);
  return value.trim();
}

function amount(value, code) {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(code);
  return value;
}

/** CRM qualification record. This is not identity verification or a legal approval. */
export function validateFmpPartner(input) {
  const v = record(input, ["partnerId", "tenantId", "displayName", "stage", "riskTier", "dueDiligenceComplete"], "FMP_PARTNER_INVALID");
  id(v.partnerId, "FMP_PARTNER_ID_INVALID");
  id(v.tenantId, "FMP_TENANT_ID_INVALID");
  text(v.displayName, "FMP_PARTNER_NAME_INVALID");
  if (!PARTNER_STAGES.has(v.stage)) throw new TypeError("FMP_PARTNER_STAGE_INVALID");
  if (!["unassessed", "low", "medium", "high"].includes(v.riskTier)) throw new TypeError("FMP_PARTNER_RISK_INVALID");
  if (typeof v.dueDiligenceComplete !== "boolean") throw new TypeError("FMP_PARTNER_DD_INVALID");
  if (["approved", "active"].includes(v.stage) && !v.dueDiligenceComplete) throw new Error("FMP_PARTNER_DUE_DILIGENCE_REQUIRED");
  if (v.stage === "active" && v.riskTier === "high") throw new Error("FMP_PARTNER_HIGH_RISK_REVIEW_REQUIRED");
  return Object.freeze({ ...v, displayName: v.displayName.trim() });
}

/** Agreement metadata. Signed/active state requires explicit approval evidence. */
export function validateFmpAgreement(input) {
  const v = record(input, ["agreementId", "tenantId", "partnerId", "packageId", "version", "state", "governanceDecisionId"], "FMP_AGREEMENT_INVALID");
  for (const key of ["agreementId", "tenantId", "partnerId", "packageId"]) id(v[key], "FMP_AGREEMENT_REFERENCE_INVALID");
  if (!Number.isSafeInteger(v.version) || v.version < 1) throw new TypeError("FMP_AGREEMENT_VERSION_INVALID");
  if (!AGREEMENT_STATES.has(v.state)) throw new TypeError("FMP_AGREEMENT_STATE_INVALID");
  if (["approved", "signed", "active"].includes(v.state)) id(v.governanceDecisionId, "FMP_AGREEMENT_APPROVAL_REQUIRED");
  return Object.freeze({ ...v });
}

/** Funding commitment/receipt metadata only; no payment is initiated or confirmed here. */
export function validateFmpFundingRecord(input) {
  const v = record(input, ["fundingId", "tenantId", "partnerId", "agreementId", "fundingType", "currency", "amountMinor", "restrictionCode", "evidenceRef", "status"], "FMP_FUNDING_INVALID");
  for (const key of ["fundingId", "tenantId", "partnerId", "agreementId"]) id(v[key], "FMP_FUNDING_REFERENCE_INVALID");
  if (!FUNDING_TYPES.has(v.fundingType)) throw new TypeError("FMP_FUNDING_TYPE_INVALID");
  if (typeof v.currency !== "string" || !CURRENCY.test(v.currency)) throw new TypeError("FMP_FUNDING_CURRENCY_INVALID");
  amount(v.amountMinor, "FMP_FUNDING_AMOUNT_INVALID");
  if (v.restrictionCode !== null) id(v.restrictionCode, "FMP_FUNDING_RESTRICTION_INVALID");
  if (v.evidenceRef !== null) id(v.evidenceRef, "FMP_FUNDING_EVIDENCE_INVALID");
  if (!["proposed", "committed", "evidence_pending", "recorded", "rejected"].includes(v.status)) throw new TypeError("FMP_FUNDING_STATUS_INVALID");
  if (v.status === "recorded" && (v.amountMinor === 0 || v.evidenceRef === null)) throw new Error("FMP_FUNDING_EVIDENCE_REQUIRED");
  return Object.freeze({ ...v });
}

/** Revenue attribution must be tied to a tenant, source and cost centre. */
export function validateFmpRevenueAttribution(input) {
  const v = record(input, ["attributionId", "tenantId", "sourceRef", "costCentre", "currency", "grossMinor", "refundMinor", "feeMinor", "period"], "FMP_REVENUE_ATTRIBUTION_INVALID");
  for (const key of ["attributionId", "tenantId", "sourceRef", "costCentre", "period"]) id(v[key], "FMP_REVENUE_REFERENCE_INVALID");
  if (typeof v.currency !== "string" || !CURRENCY.test(v.currency)) throw new TypeError("FMP_REVENUE_CURRENCY_INVALID");
  for (const key of ["grossMinor", "refundMinor", "feeMinor"]) amount(v[key], "FMP_REVENUE_AMOUNT_INVALID");
  if (v.refundMinor + v.feeMinor > v.grossMinor) throw new Error("FMP_REVENUE_NET_NEGATIVE");
  return Object.freeze({ ...v, eligibleNetMinor: v.grossMinor - v.refundMinor - v.feeMinor });
}

/** Governance decision is a recorded control, not a substitute for legal or regulated approval. */
export function validateFmpGovernanceDecision(input) {
  const v = record(input, ["decisionId", "tenantId", "subjectType", "subjectId", "decision", "actorId", "reasonCode", "secondApproverId"], "FMP_GOVERNANCE_DECISION_INVALID");
  for (const key of ["decisionId", "tenantId", "subjectId", "actorId", "reasonCode"]) id(v[key], "FMP_GOVERNANCE_REFERENCE_INVALID");
  if (!["partner", "agreement", "funding", "revenue", "ledger_period", "payout"].includes(v.subjectType)) throw new TypeError("FMP_GOVERNANCE_SUBJECT_INVALID");
  if (!GOVERNANCE_DECISIONS.has(v.decision)) throw new TypeError("FMP_GOVERNANCE_DECISION_INVALID");
  if (v.secondApproverId !== null) id(v.secondApproverId, "FMP_GOVERNANCE_APPROVER_INVALID");
  if (v.decision === "release_hold" && (!v.secondApproverId || v.secondApproverId === v.actorId)) {
    throw new Error("FMP_GOVERNANCE_DUAL_CONTROL_REQUIRED");
  }
  return Object.freeze({ ...v });
}

/** Cross-module reference check for an enquiry-to-agreement-to-funding chain. */
export function validateFmpWorkflowLinkage(input) {
  const v = record(input, ["partner", "agreement", "funding"], "FMP_WORKFLOW_INPUT_INVALID");
  const p = validateFmpPartner(v.partner);
  const a = validateFmpAgreement(v.agreement);
  const f = validateFmpFundingRecord(v.funding);
  if (p.tenantId !== a.tenantId || a.tenantId !== f.tenantId) throw new Error("FMP_TENANT_BOUNDARY_VIOLATION");
  if (a.partnerId !== p.partnerId || f.partnerId !== p.partnerId || f.agreementId !== a.agreementId) {
    throw new Error("FMP_WORKFLOW_REFERENCE_MISMATCH");
  }
  if (p.stage !== "approved" && p.stage !== "active") throw new Error("FMP_PARTNER_NOT_APPROVED");
  if (!["signed", "active", "fulfilled"].includes(a.state)) throw new Error("FMP_AGREEMENT_NOT_EXECUTABLE");
  return Object.freeze({ tenantId: p.tenantId, partnerId: p.partnerId, agreementId: a.agreementId, fundingId: f.fundingId, fundingStatus: f.status, realFundsAccepted: false });
}
