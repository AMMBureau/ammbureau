const ALLOWED_INSTRUMENTS = new Set([
  "adequacy",
  "approved-transfer-regulations",
  "standard-contractual-clauses",
  "binding-corporate-rules",
  "approved-transfer-instrument",
  "statutory-condition",
  "explicit-consent",
]);
const PROPOSAL_FIELDS = new Set(["tenantId", "originCountry", "destinationCountry", "recipientId", "purpose", "dataCategories", "processorIds"]);
const ASSESSMENT_FIELDS = new Set([
  "id", "status", "tenantId", "originCountry", "destinationCountry", "recipientId", "purpose",
  "dataCategories", "processorIds", "instrument", "governingRegime", "legalRuleSetVersion",
  "legalAssessmentId", "recipientContractId", "securityAssessmentId", "approvedBy", "approvedAt",
  "expiresAt", "onwardTransfersApproved", "securityControlsVerified", "highRisk", "dpiaStatus",
  "consentStatus", "consentScope", "consentRevoked", "consentRecordId", "consentNoticeVersion", "consentCapturedAt",
]);
const CONTEXT_FIELDS = new Set(["actorTenantId", "authenticatedActorId", "now"]);
const MAX_TRANSFER_IDENTIFIERS = 100;
const POLICY_ERROR_CODES = new WeakMap();

function policyError(code) {
  const error = new TypeError(code);
  POLICY_ERROR_CODES.set(error, code);
  return error;
}

const REQUIRED_EVIDENCE = Object.freeze([
  "legalAssessmentId",
  "recipientContractId",
  "securityAssessmentId",
  "approvedBy",
]);

function plainRecord(value, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw policyError(code);
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw policyError(code);
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string") throw policyError(code);
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw policyError(code);
      Object.defineProperty(snapshot, key, { value: descriptor.value, enumerable: true, writable: false, configurable: false });
    }
    return snapshot;
  } catch (error) {
    // WeakMap lookup does not inspect a thrown object. In particular, never
    // use instanceof, .message, or other property reads on hostile Proxy errors.
    if (POLICY_ERROR_CODES.get(error) === code) throw error;
    throw policyError(code);
  }
}

function rejectUnknownFields(record, allowed, code) {
  for (const key of Reflect.ownKeys(record)) {
    if (typeof key !== "string" || !allowed.has(key)) throw new TypeError(code);
  }
}

function requireOwnFields(record, fields, code) {
  for (const field of fields) {
    const descriptor = Object.getOwnPropertyDescriptor(record, field);
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
      throw new TypeError(code);
    }
  }
}

function text(value, field, max = 256) {
  if (typeof value !== "string" || value.length === 0 || value.length > max || value.trim() !== value) {
    throw new TypeError(`INVALID_${field.toUpperCase()}`);
  }
  return value;
}

function date(value, field) {
  text(value, field, 64);
  const time = Date.parse(value);
  if (!Number.isFinite(time) || new Date(time).toISOString() !== value) {
    throw new TypeError(`INVALID_${field.toUpperCase()}`);
  }
  return time;
}

function uniqueTextArray(value, field) {
  const invalidCode = `INVALID_${field.toUpperCase()}`;
  const duplicateCode = `DUPLICATE_${field.toUpperCase()}`;
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw policyError(invalidCode);
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 1 ||
        lengthDescriptor.value > MAX_TRANSFER_IDENTIFIERS) throw policyError(invalidCode);
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(value);
    const result = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw policyError(invalidCode);
      result.push(text(descriptor.value, field, 128));
    }
    for (const key of keys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(0|[1-9][0-9]*)$/.test(key) || Number(key) >= length) throw policyError(invalidCode);
    }
    if (new Set(result).size !== result.length) throw policyError(duplicateCode);
    return result;
  } catch (error) {
    const policyCode = POLICY_ERROR_CODES.get(error);
    if (policyCode === invalidCode || policyCode === duplicateCode) throw error;
    throw policyError(invalidCode);
  }
}

/**
 * Fail-closed policy gate for a proposed cross-border personal-data transfer.
 *
 * This helper is an engineering control, not a legal determination. The caller
 * must load the assessment from trusted persistence, authenticate the actor,
 * and bind it to the tenant, actual destination and actual recipient. Jurisdiction
 * rules and accepted instruments must be reviewed and configured by counsel.
 */
export function assertCrossBorderTransferAuthorized(proposal, assessment, context = {}) {
  proposal = plainRecord(proposal, "INVALID_TRANSFER_PROPOSAL");
  assessment = plainRecord(assessment, "INVALID_TRANSFER_ASSESSMENT");
  context = plainRecord(context, "INVALID_TRANSFER_CONTEXT");
  rejectUnknownFields(proposal, PROPOSAL_FIELDS, "TRANSFER_PROPOSAL_FIELDS_INVALID");
  rejectUnknownFields(assessment, ASSESSMENT_FIELDS, "TRANSFER_ASSESSMENT_FIELDS_INVALID");
  rejectUnknownFields(context, CONTEXT_FIELDS, "TRANSFER_CONTEXT_FIELDS_INVALID");
  requireOwnFields(proposal, [
    "tenantId", "originCountry", "destinationCountry", "recipientId",
    "purpose", "dataCategories", "processorIds",
  ], "TRANSFER_PROPOSAL_FIELDS_INVALID");
  requireOwnFields(assessment, [
    "id", "status", "tenantId", "originCountry", "destinationCountry",
    "recipientId", "purpose", "dataCategories", "processorIds", "instrument",
    "governingRegime", "legalRuleSetVersion", "legalAssessmentId", "recipientContractId", "securityAssessmentId",
    "approvedBy", "approvedAt", "expiresAt", "onwardTransfersApproved",
    "securityControlsVerified", "highRisk",
  ], "TRANSFER_ASSESSMENT_FIELDS_INVALID");
  requireOwnFields(context, ["actorTenantId", "authenticatedActorId"], "TRANSFER_CONTEXT_FIELDS_INVALID");

  const tenantId = text(proposal.tenantId, "tenant_id", 128);
  const originCountry = text(proposal.originCountry, "origin_country", 3).toUpperCase();
  const destinationCountry = text(proposal.destinationCountry, "destination_country", 3).toUpperCase();
  const recipientId = text(proposal.recipientId, "recipient_id", 256);
  const purpose = text(proposal.purpose, "purpose", 512);
  const categories = uniqueTextArray(proposal.dataCategories, "data_category");
  const processors = uniqueTextArray(proposal.processorIds, "processor_id");
  if (!/^[A-Z]{2,3}$/.test(originCountry) || !/^[A-Z]{2,3}$/.test(destinationCountry)) {
    throw new TypeError("INVALID_TRANSFER_COUNTRY");
  }
  if (originCountry === destinationCountry) throw new Error("CROSS_BORDER_TRANSFER_NOT_APPLICABLE");

  if (assessment.status !== "approved") throw new Error("TRANSFER_ASSESSMENT_NOT_APPROVED");
  if (assessment.tenantId !== tenantId ||
      assessment.originCountry !== originCountry ||
      assessment.destinationCountry !== destinationCountry ||
      assessment.recipientId !== recipientId ||
      assessment.purpose !== purpose) {
    throw new Error("TRANSFER_ASSESSMENT_SCOPE_MISMATCH");
  }
  const assessedCategories = uniqueTextArray(assessment.dataCategories, "assessed_data_category");
  if (categories.some((category) => !assessedCategories.includes(category))) {
    throw new Error("TRANSFER_DATA_CATEGORY_NOT_ASSESSED");
  }
  const assessedProcessors = uniqueTextArray(assessment.processorIds, "assessed_processor_id");
  if (processors.some((processor) => !assessedProcessors.includes(processor))) {
    throw new Error("TRANSFER_PROCESSOR_NOT_ASSESSED");
  }

  if (!ALLOWED_INSTRUMENTS.has(assessment.instrument)) throw new Error("TRANSFER_INSTRUMENT_INVALID");
  text(assessment.governingRegime, "governing_regime", 96);
  text(assessment.legalRuleSetVersion, "legal_rule_set_version", 64);
  for (const field of REQUIRED_EVIDENCE) text(assessment[field], field);
  const approvedAt = date(assessment.approvedAt, "approved_at");
  const expiresAt = date(assessment.expiresAt, "expires_at");
  // An omitted clock uses wall time; an explicitly supplied null/undefined or
  // malformed value is rejected rather than silently falling back to wall time.
  const nowDescriptor = Object.getOwnPropertyDescriptor(context, "now");
  const nowValue = nowDescriptor ? nowDescriptor.value : new Date().toISOString();
  const now = date(nowValue, "now");
  if (expiresAt <= approvedAt || now < approvedAt || now >= expiresAt) {
    throw new Error("TRANSFER_ASSESSMENT_EXPIRED_OR_NOT_YET_VALID");
  }
  if (typeof assessment.highRisk !== "boolean") throw new TypeError("INVALID_HIGH_RISK_FLAG");
  if (assessment.onwardTransfersApproved !== true) throw new Error("ONWARD_TRANSFER_NOT_APPROVED");
  if (assessment.securityControlsVerified !== true) throw new Error("TRANSFER_SECURITY_CONTROLS_UNVERIFIED");
  if (assessment.highRisk === true && assessment.dpiaStatus !== "approved") {
    throw new Error("TRANSFER_DPIA_NOT_APPROVED");
  }
  if (assessment.instrument === "explicit-consent") {
    requireOwnFields(assessment, [
      "consentStatus", "consentScope", "consentRevoked",
      "consentRecordId", "consentNoticeVersion", "consentCapturedAt",
    ], "TRANSFER_CONSENT_EVIDENCE_INVALID");
    if (assessment.consentStatus !== "valid" ||
        assessment.consentScope !== "cross-border-transfer" ||
        assessment.consentRevoked !== false) {
      throw new Error("TRANSFER_CONSENT_INVALID");
    }
    text(assessment.consentRecordId, "consent_record_id", 128);
    text(assessment.consentNoticeVersion, "consent_notice_version", 128);
    const consentCapturedAt = date(assessment.consentCapturedAt, "consent_captured_at");
    if (consentCapturedAt > approvedAt) throw new Error("TRANSFER_CONSENT_CAPTURED_AFTER_APPROVAL");
    if (consentCapturedAt > now) throw new Error("TRANSFER_CONSENT_NOT_YET_CAPTURED");
  }
  if (context.actorTenantId !== tenantId) throw new Error("TRANSFER_ACTOR_TENANT_MISMATCH");
  // The actor performing the transfer need not be the approver; the authenticated
  // executor must still be identified in trusted server context.
  text(context.authenticatedActorId, "authenticated_actor_id", 128);

  return Object.freeze({
    authorized: true,
    tenantId,
    originCountry,
    destinationCountry,
    recipientId,
    assessmentId: text(assessment.id, "assessment_id", 128),
    instrument: assessment.instrument,
    governingRegime: assessment.governingRegime,
    legalRuleSetVersion: assessment.legalRuleSetVersion,
    expiresAt: new Date(expiresAt).toISOString(),
  });
}
