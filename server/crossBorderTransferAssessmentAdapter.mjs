import { assertOnwardTransferEvidence } from "./onwardTransferEvidencePolicy.mjs";
import { assertTransferConsentLifecycle } from "./transferConsentStatePolicy.mjs";

const REQUIRED = Object.freeze([
  "id", "status", "tenantId", "originCountry", "destinationCountry",
  "recipientId", "purpose", "dataCategories", "processorIds", "instrument",
  "governingRegime", "legalRuleSetVersion", "legalAssessmentId", "recipientContractId", "securityAssessmentId",
  "approvedBy", "approvedAt", "expiresAt", "onwardTransfersApproved", "onwardTransfers",
  "securityControlsVerified", "highRisk",
]); 
const SNAPSHOT_FIELDS = new Set([...REQUIRED, "dpiaStatus", "consent"]);
const POLICY_ERROR_CODES = new WeakMap();

function policyError(code) {
  const error = new TypeError(code);
  POLICY_ERROR_CODES.set(error, code);
  return error;
}

const CONSENT_FIELDS = new Set(["status", "scope", "recordId", "noticeVersion", "capturedAt", "revokedAt", "revokedBy"]);

function rejectUnknownFields(value, allowed, code) {
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string" || !allowed.has(key)) throw new TypeError(code);
  }
}

function plainRecord(value, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError(code);
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new TypeError(code);
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string") throw new TypeError(code);
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError(code);
      Object.defineProperty(snapshot, key, { value: descriptor.value, enumerable: true, writable: false, configurable: false });
    }
    return snapshot;
  } catch {
    throw new TypeError(code);
  }
}
function snapshotTransferEdges(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
      throw new TypeError("INVALID_TRANSFER_ONWARD_EDGES");
    }
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 || lengthDescriptor.value > 50) {
      throw new TypeError("INVALID_TRANSFER_ONWARD_EDGES");
    }
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(value);
    const output = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new TypeError("INVALID_TRANSFER_ONWARD_EDGES");
      }
      output.push(descriptor.value);
    }
    for (const key of keys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(0|[1-9]\\d*)$/.test(key) || Number(key) >= length) {
        throw new TypeError("INVALID_TRANSFER_ONWARD_EDGES");
      }
    }
    return output;
  } catch {
    throw new TypeError("INVALID_TRANSFER_ONWARD_EDGES");
  }
}

function own(value, key, code) {
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError(code);
  return descriptor.value;
}

function optional(value, key) {
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  if (!descriptor) return undefined;
  if (!Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError("INVALID_OPTIONAL_" + key.toUpperCase());
  return descriptor.value;
}

function requiredText(value, field, max = 256) {
  if (typeof value !== "string" || value.length === 0 || value.length > max || value.trim() !== value) {
    throw new TypeError(`INVALID_${field.toUpperCase()}`);
  }
  return value;
}

function dateString(value, field) {
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value)) || new Date(Date.parse(value)).toISOString() !== value) {
    throw new TypeError(`INVALID_${field.toUpperCase()}`);
  }
  return value;
}

function uniqueStrings(value, field) {
  const invalidCode = `INVALID_${field.toUpperCase()}`;
  const duplicateCode = `DUPLICATE_${field.toUpperCase()}`;
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw policyError(invalidCode);
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 1 || lengthDescriptor.value > 100) {
      throw policyError(invalidCode);
    }
    const length = lengthDescriptor.value;
    const output = [];
    const ownKeys = Reflect.ownKeys(value);
    for (const key of ownKeys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(0|[1-9][0-9]*)$/.test(key) || Number(key) >= length) throw policyError(invalidCode);
    }
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw policyError(invalidCode);
      output.push(requiredText(descriptor.value, field, 128));
    }
    if (new Set(output).size !== output.length) throw policyError(duplicateCode);
    return output;
  } catch (error) {
    const code = POLICY_ERROR_CODES.get(error);
    if (code === invalidCode || code === duplicateCode) throw error;
    throw policyError(invalidCode);
  }
}
/**
 * Convert a trusted, normalized assessment snapshot into the flat contract
 * consumed by assertCrossBorderTransferAuthorized. Callers must obtain the
 * snapshot from a tenant-scoped Mongoose query and normalize BSON IDs and Dates
 * before calling this adapter. This function performs no database access.
 */
export function toCrossBorderTransferPolicyAssessment(snapshot) {
  snapshot = plainRecord(snapshot, "INVALID_TRANSFER_ASSESSMENT_SNAPSHOT");
  rejectUnknownFields(snapshot, SNAPSHOT_FIELDS, "TRANSFER_ASSESSMENT_SNAPSHOT_FIELDS_INVALID");
  for (const field of REQUIRED) own(snapshot, field, "TRANSFER_ASSESSMENT_SNAPSHOT_FIELDS_INVALID");

  const onwardTransfers = snapshotTransferEdges(own(snapshot, "onwardTransfers", "INVALID_ONWARD_TRANSFERS"));
  assertOnwardTransferEvidence(onwardTransfers, own(snapshot, "originCountry", "INVALID_ORIGIN_COUNTRY"));
  if (onwardTransfers.length > 0 && own(snapshot, "onwardTransfersApproved", "INVALID_ONWARD_TRANSFER_APPROVAL") !== true) {
    throw new TypeError("ONWARD_TRANSFER_APPROVAL_REQUIRED");
  }

  const output = {
    id: requiredText(own(snapshot, "id", "INVALID_ID"), "id", 128),
    status: requiredText(own(snapshot, "status", "INVALID_STATUS"), "status", 32),
    tenantId: requiredText(own(snapshot, "tenantId", "INVALID_TENANT_ID"), "tenant_id", 128),
    originCountry: requiredText(own(snapshot, "originCountry", "INVALID_ORIGIN_COUNTRY"), "origin_country", 3).toUpperCase(),
    destinationCountry: requiredText(own(snapshot, "destinationCountry", "INVALID_DESTINATION_COUNTRY"), "destination_country", 3).toUpperCase(),
    recipientId: requiredText(own(snapshot, "recipientId", "INVALID_RECIPIENT_ID"), "recipient_id"),
    purpose: requiredText(own(snapshot, "purpose", "INVALID_PURPOSE"), "purpose", 512),
    dataCategories: uniqueStrings(own(snapshot, "dataCategories", "INVALID_DATA_CATEGORIES"), "data_category"),
    processorIds: uniqueStrings(own(snapshot, "processorIds", "INVALID_PROCESSOR_IDS"), "processor_id"),
    instrument: own(snapshot, "instrument", "INVALID_INSTRUMENT"),
    governingRegime: requiredText(own(snapshot, "governingRegime", "INVALID_GOVERNING_REGIME"), "governing_regime", 96),
    legalRuleSetVersion: requiredText(own(snapshot, "legalRuleSetVersion", "INVALID_LEGAL_RULE_SET_VERSION"), "legal_rule_set_version", 64),
    legalAssessmentId: requiredText(own(snapshot, "legalAssessmentId", "INVALID_LEGAL_ASSESSMENT_ID"), "legal_assessment_id"),
    recipientContractId: requiredText(own(snapshot, "recipientContractId", "INVALID_RECIPIENT_CONTRACT_ID"), "recipient_contract_id"),
    securityAssessmentId: requiredText(own(snapshot, "securityAssessmentId", "INVALID_SECURITY_ASSESSMENT_ID"), "security_assessment_id"),
    approvedBy: requiredText(own(snapshot, "approvedBy", "INVALID_APPROVED_BY"), "approved_by", 128),
    approvedAt: dateString(own(snapshot, "approvedAt", "INVALID_APPROVED_AT"), "approved_at"),
    expiresAt: dateString(own(snapshot, "expiresAt", "INVALID_EXPIRES_AT"), "expires_at"),
    onwardTransfersApproved: own(snapshot, "onwardTransfersApproved", "INVALID_ONWARD_TRANSFER_APPROVAL"),
    securityControlsVerified: own(snapshot, "securityControlsVerified", "INVALID_SECURITY_CONTROLS"),
    highRisk: own(snapshot, "highRisk", "INVALID_HIGH_RISK"),
  };

  const dpiaStatus = optional(snapshot, "dpiaStatus");
  if (dpiaStatus !== undefined) output.dpiaStatus = dpiaStatus;

  const consent = optional(snapshot, "consent");
  if (consent !== undefined) {
    const consentSnapshot = plainRecord(consent, "INVALID_CONSENT");
    rejectUnknownFields(consentSnapshot, CONSENT_FIELDS, "INVALID_CONSENT");
    const consentStatus = requiredText(own(consentSnapshot, "status", "INVALID_CONSENT_STATUS"), "consent_status", 32);
    const consentCapturedAt = dateString(own(consentSnapshot, "capturedAt", "INVALID_CONSENT_CAPTURED_AT"), "consent_captured_at");
    const revokedAtValue = optional(consentSnapshot, "revokedAt");
    const revokedByValue = optional(consentSnapshot, "revokedBy");
    const revokedAt = revokedAtValue == null ? null : dateString(revokedAtValue, "consent_revoked_at");
    const revokedBy = revokedByValue == null ? null : requiredText(revokedByValue, "consent_revoked_by", 128);
    assertTransferConsentLifecycle({
      status: consentStatus,
      capturedAt: consentCapturedAt,
      revokedAt,
      revokedBy,
      assessmentStatus: output.status,
      instrument: output.instrument,
      approvedAt: output.approvedAt,
    });
    output.consentStatus = consentStatus;
    output.consentScope = requiredText(own(consentSnapshot, "scope", "INVALID_CONSENT_SCOPE"), "consent_scope", 64);
    output.consentRevoked = output.consentStatus === "revoked";
    output.consentRecordId = requiredText(own(consentSnapshot, "recordId", "INVALID_CONSENT_RECORD_ID"), "consent_record_id", 128);
    output.consentNoticeVersion = requiredText(own(consentSnapshot, "noticeVersion", "INVALID_CONSENT_NOTICE_VERSION"), "consent_notice_version", 128);
    output.consentCapturedAt = consentCapturedAt;
  }
  return Object.freeze(output);
}
