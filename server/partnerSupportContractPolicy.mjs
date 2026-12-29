import { assertNonReturnSupportPackage } from "./partnerSupportPackagePolicy.mjs";

const CONTRACT_KEYS = [
  "packageId", "version", "category", "title", "deliverables",
  "restriction", "expiresAt", "receiptRequired", "reportingCadence",
  "financialReturnPromised", "repaymentTermsDocumented", "memberDataAccess",
  "safetyInfluence", "moderationInfluence", "verificationInfluence", "matchingInfluence",
];
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CADENCES = new Set(["none", "quarterly", "semiannual", "annual", "at_completion"]);

function snapshotRecord(value, keys) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const ownKeys = Reflect.ownKeys(value);
    if (ownKeys.length !== keys.length || ownKeys.some(key => typeof key !== "string" || !keys.includes(key))) return null;
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    return null;
  }
}

function snapshotDeliverables(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
    const length = Object.getOwnPropertyDescriptor(value, "length")?.value;
    if (!Number.isSafeInteger(length) || length < 1 || length > 20) return null;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1 || keys.some(key => key !== "length" &&
        (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) return null;
    const items = [];
    for (let i = 0; i < length; i += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(i));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable ||
          typeof descriptor.value !== "string" || descriptor.value.length < 1 ||
          descriptor.value.length > 240 || descriptor.value.trim() !== descriptor.value) return null;
      items.push(descriptor.value);
    }
    if (new Set(items).size !== items.length) return null;
    return items;
  } catch {
    return null;
  }
}

function validTimestamp(value) {
  if (value === null) return true;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return false;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) && new Date(parsed).toISOString() === value;
}

/**
 * Validates an immutable, versioned non-return support package definition.
 * It is a policy contract only: it does not publish an offer, accept funds,
 * create a partner entitlement, issue a receipt, or authorize payment.
 */
export function assertPartnerSupportContract(input) {
  const value = snapshotRecord(input, CONTRACT_KEYS);
  if (!value) throw new TypeError("FMP_SUPPORT_CONTRACT_INVALID");
  if (typeof value.packageId !== "string" || !IDENTIFIER.test(value.packageId)) {
    throw new TypeError("FMP_SUPPORT_PACKAGE_ID_INVALID");
  }
  if (!Number.isSafeInteger(value.version) || value.version < 1) {
    throw new TypeError("FMP_SUPPORT_VERSION_INVALID");
  }
  if (typeof value.title !== "string" || value.title.length < 1 ||
      value.title.length > 120 || value.title.trim() !== value.title) {
    throw new TypeError("FMP_SUPPORT_TITLE_INVALID");
  }
  const deliverables = snapshotDeliverables(value.deliverables);
  if (!deliverables) throw new TypeError("FMP_SUPPORT_DELIVERABLES_INVALID");
  if (value.restriction !== null && (typeof value.restriction !== "string" ||
      value.restriction.length < 1 || value.restriction.length > 500 ||
      value.restriction.trim() !== value.restriction)) {
    throw new TypeError("FMP_SUPPORT_RESTRICTION_INVALID");
  }
  if (value.category === "grant" && value.restriction === null) {
    throw new Error("FMP_SUPPORT_GRANT_RESTRICTION_REQUIRED");
  }
  if (!validTimestamp(value.expiresAt)) throw new TypeError("FMP_SUPPORT_EXPIRY_INVALID");
  if (typeof value.receiptRequired !== "boolean") throw new TypeError("FMP_SUPPORT_RECEIPT_FLAG_INVALID");
  if (!CADENCES.has(value.reportingCadence)) throw new TypeError("FMP_SUPPORT_REPORTING_CADENCE_INVALID");
  if (value.category === "donation" && value.reportingCadence !== "none" &&
      value.reportingCadence !== "at_completion") {
    throw new Error("FMP_SUPPORT_DONATION_REPORTING_INVALID");
  }

  const policy = assertNonReturnSupportPackage({
    category: value.category,
    financialReturnPromised: value.financialReturnPromised,
    repaymentTermsDocumented: value.repaymentTermsDocumented,
    memberDataAccess: value.memberDataAccess,
    safetyInfluence: value.safetyInfluence,
    moderationInfluence: value.moderationInfluence,
    verificationInfluence: value.verificationInfluence,
    matchingInfluence: value.matchingInfluence,
  });

  return Object.freeze({
    packageId: value.packageId,
    version: value.version,
    category: policy.category,
    title: value.title,
    deliverables: Object.freeze(deliverables.slice()),
    restriction: value.restriction,
    expiresAt: value.expiresAt,
    receiptRequired: value.receiptRequired,
    reportingCadence: value.reportingCadence,
    financialReturnPromised: false,
    repaymentTermsDocumented: policy.repaymentTermsDocumented,
    memberDataAccess: false,
    safetyInfluence: false,
    moderationInfluence: false,
    verificationInfluence: false,
    matchingInfluence: false,
  });
}
