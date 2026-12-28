const SUPPORT_CATEGORIES = new Set(["donation", "grant", "sponsorship", "in_kind", "recoverable_grant"]);
const PACKAGE_KEYS = ["category", "financialReturnPromised", "repaymentTermsDocumented", "memberDataAccess", "safetyInfluence", "moderationInfluence", "verificationInfluence", "matchingInfluence"];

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

/**
 * Validates a non-return partner support package.
 * This is a pure policy primitive, not an offer, contract or funds-acceptance route.
 */
export function assertNonReturnSupportPackage(input) {
  const value = snapshotRecord(input, PACKAGE_KEYS);
  if (!value) throw new TypeError("FMP_SUPPORT_PACKAGE_INVALID");
  if (!SUPPORT_CATEGORIES.has(value.category)) throw new TypeError("FMP_SUPPORT_CATEGORY_INVALID");
  for (const key of PACKAGE_KEYS.slice(1)) {
    if (typeof value[key] !== "boolean") throw new TypeError("FMP_SUPPORT_FLAG_INVALID");
  }
  if (value.financialReturnPromised) throw new Error("FMP_SUPPORT_RETURN_PROHIBITED");
  if (value.memberDataAccess || value.safetyInfluence || value.moderationInfluence ||
      value.verificationInfluence || value.matchingInfluence) {
    throw new Error("FMP_SUPPORT_PRIVILEGE_PROHIBITED");
  }
  if (value.category === "recoverable_grant" && !value.repaymentTermsDocumented) {
    throw new Error("FMP_REPAYMENT_TERMS_REQUIRED");
  }
  if (value.category !== "recoverable_grant" && value.repaymentTermsDocumented) {
    throw new Error("FMP_REPAYMENT_TERMS_NOT_APPLICABLE");
  }
  return Object.freeze({
    category: value.category,
    financialReturnPromised: false,
    repaymentTermsDocumented: value.repaymentTermsDocumented,
    memberDataAccess: false,
    safetyInfluence: false,
    moderationInfluence: false,
    verificationInfluence: false,
    matchingInfluence: false,
  });
}
