/**
 * Versioned compatibility boundary for legacy persisted data-rights records.
 *
 * The current MongoDB enum cannot losslessly represent the four frontend API
 * request types. This policy deliberately refuses to invent mappings.
 * It performs no database access or migration.
 */
export const DATA_RIGHTS_API_CONTRACT_VERSION = 1;
export const DATA_RIGHTS_API_REQUEST_TYPES = Object.freeze([
  "access", "export", "rectification", "erasure",
]);

const LEGACY_TYPES = new Map([
  ["access_export", Object.freeze({
    classification: "ambiguous_legacy",
    apiType: null,
    actionable: false,
    reasonCode: "LEGACY_ACCESS_EXPORT_INTENT_AMBIGUOUS",
  })],
  ["account_deletion", Object.freeze({
    classification: "legacy_semantics_unverified",
    apiType: null,
    actionable: false,
    reasonCode: "LEGACY_ACCOUNT_DELETION_SEMANTICS_UNVERIFIED",
  })],
]);

const LEGACY_STATUSES = new Set([
  "pending", "in_review", "approved", "rejected", "completed", "cancelled",
]);

export function classifyLegacyDataRightsType(requestType) {
  const result = LEGACY_TYPES.get(requestType);
  if (result) return Object.freeze({ ...result });
  return Object.freeze({
    classification: "unsupported_legacy",
    apiType: null,
    actionable: false,
    reasonCode: "LEGACY_REQUEST_TYPE_UNRECOGNIZED",
  });
}

export function classifyLegacyDataRightsStatus(status) {
  if (!LEGACY_STATUSES.has(status)) {
    return Object.freeze({
      classification: "unsupported_legacy",
      apiStatus: null,
      actionable: false,
      reasonCode: "LEGACY_REQUEST_STATUS_UNRECOGNIZED",
    });
  }
  return Object.freeze({
    classification: "legacy_status_unmapped",
    apiStatus: null,
    actionable: false,
    reasonCode: "LEGACY_STATUS_MAPPING_REQUIRES_VERSIONED_MIGRATION",
  });
}

export function assertDataRightsApiTypePersistable(apiType) {
  if (!DATA_RIGHTS_API_REQUEST_TYPES.includes(apiType)) {
    throw new TypeError("DATA_RIGHTS_API_REQUEST_TYPE_UNSUPPORTED");
  }
  throw new Error("DATA_RIGHTS_API_SCHEMA_MIGRATION_REQUIRED");
}

export function classifyLegacyDataRightsRecord(record) {
  if (!record || typeof record !== "object") {
    throw new TypeError("LEGACY_DATA_RIGHTS_RECORD_REQUIRED");
  }
  let isArray;
  let prototype;
  try {
    isArray = Array.isArray(record);
    prototype = Object.getPrototypeOf(record);
  } catch {
    throw new TypeError("LEGACY_DATA_RIGHTS_RECORD_INVALID");
  }
  if (isArray) throw new TypeError("LEGACY_DATA_RIGHTS_RECORD_REQUIRED");
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError("LEGACY_DATA_RIGHTS_RECORD_MUST_BE_PLAIN");
  }
  let typeDescriptor;
  let statusDescriptor;
  try {
    typeDescriptor = Object.getOwnPropertyDescriptor(record, "requestType");
    statusDescriptor = Object.getOwnPropertyDescriptor(record, "status");
  } catch {
    throw new TypeError("LEGACY_DATA_RIGHTS_RECORD_INVALID");
  }
  if (!typeDescriptor || !Object.hasOwn(typeDescriptor, "value") || !typeDescriptor.enumerable ||
      !statusDescriptor || !Object.hasOwn(statusDescriptor, "value") || !statusDescriptor.enumerable) {
    throw new TypeError("LEGACY_DATA_RIGHTS_RECORD_FIELDS_INVALID");
  }
  const type = classifyLegacyDataRightsType(typeDescriptor.value);
  const status = classifyLegacyDataRightsStatus(statusDescriptor.value);
  return Object.freeze({
    contractVersion: DATA_RIGHTS_API_CONTRACT_VERSION,
    requestType: type,
    status,
    actionable: false,
    requiresManualReview: true,
  });
}
