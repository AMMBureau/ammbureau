const ALLOWED_INSTRUMENTS = new Set([
  "adequacy",
  "standard-contractual-clauses",
  "binding-corporate-rules",
  "approved-transfer-instrument",
  "statutory-condition",
  "explicit-consent",
]);
const REQUIRED_EVIDENCE = Object.freeze([
  "legalAssessmentId",
  "recipientContractId",
  "securityAssessmentId",
  "approvedBy",
]);

function plainRecord(value, code) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError(code);
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) throw new TypeError(code);
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string") throw new TypeError(code);
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError(code);
  }
  return value;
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
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype || value.length === 0) {
    throw new TypeError(`INVALID_${field.toUpperCase()}`);
  }
  const result = [];
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
      throw new TypeError(`INVALID_${field.toUpperCase()}`);
    }
    result.push(text(descriptor.value, field, 128));
  }
  if (new Set(result).size !== result.length) throw new TypeError(`DUPLICATE_${field.toUpperCase()}`);
  return result;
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
  plainRecord(proposal, "INVALID_TRANSFER_PROPOSAL");
  plainRecord(assessment, "INVALID_TRANSFER_ASSESSMENT");
  plainRecord(context, "INVALID_TRANSFER_CONTEXT");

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
  for (const field of REQUIRED_EVIDENCE) text(assessment[field], field);
  const approvedAt = date(assessment.approvedAt, "approved_at");
  const expiresAt = date(assessment.expiresAt, "expires_at");
  const nowValue = context.now ?? new Date().toISOString();
  const now = date(nowValue, "now");
  if (expiresAt <= approvedAt || now < approvedAt || now >= expiresAt) {
    throw new Error("TRANSFER_ASSESSMENT_EXPIRED_OR_NOT_YET_VALID");
  }
  if (assessment.onwardTransfersApproved !== true) throw new Error("ONWARD_TRANSFER_NOT_APPROVED");
  if (assessment.securityControlsVerified !== true) throw new Error("TRANSFER_SECURITY_CONTROLS_UNVERIFIED");
  if (assessment.highRisk === true && assessment.dpiaStatus !== "approved") {
    throw new Error("TRANSFER_DPIA_NOT_APPROVED");
  }
  if (assessment.instrument === "explicit-consent") {
    if (assessment.consentStatus !== "valid" ||
        assessment.consentScope !== "cross-border-transfer" ||
        assessment.consentRevoked === true) {
      throw new Error("TRANSFER_CONSENT_INVALID");
    }
  }
  if (context.actorTenantId !== tenantId) throw new Error("TRANSFER_ACTOR_TENANT_MISMATCH");
  if (context.authenticatedActorId !== assessment.approvedBy) {
    // The actor performing a transfer need not be the approver; the authenticated
    // executor must be separately identified and the approval must be persisted.
    text(context.authenticatedActorId, "authenticated_actor_id", 128);
  }

  return Object.freeze({
    authorized: true,
    tenantId,
    originCountry,
    destinationCountry,
    recipientId,
    assessmentId: text(assessment.id, "assessment_id", 128),
    instrument: assessment.instrument,
    expiresAt: new Date(expiresAt).toISOString(),
  });
}
