const INPUT_KEYS = ["eligibleNetReceiptsMinor", "rateBps", "capRemainingMinor", "currency"];

function snapshotRecord(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== INPUT_KEYS.length || keys.some(key => typeof key !== "string" || !INPUT_KEYS.includes(key))) return null;
    const result = Object.create(null);
    for (const key of INPUT_KEYS) {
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
 * Deterministic synthetic-only revenue-share accrual calculator.
 * It creates no payout instruction and makes no legal determination or ROI promise.
 */
export function calculateRevenueShareShadow(input) {
  const value = snapshotRecord(input);
  if (!value) throw new TypeError("FMP_ROI_INPUT_INVALID");
  if (!Number.isSafeInteger(value.eligibleNetReceiptsMinor) || value.eligibleNetReceiptsMinor < 0 ||
      !Number.isSafeInteger(value.capRemainingMinor) || value.capRemainingMinor < 0) {
    throw new TypeError("FMP_ROI_AMOUNT_INVALID");
  }
  if (!Number.isSafeInteger(value.rateBps) || value.rateBps < 0 || value.rateBps > 10_000) {
    throw new TypeError("FMP_ROI_RATE_INVALID");
  }
  if (typeof value.currency !== "string" || !/^[A-Z]{3}$/.test(value.currency)) {
    throw new TypeError("FMP_ROI_CURRENCY_INVALID");
  }
  // BigInt prevents precision loss when the intermediate product exceeds Number.MAX_SAFE_INTEGER.
  const exactAccrual = (BigInt(value.eligibleNetReceiptsMinor) * BigInt(value.rateBps)) / 10_000n;
  if (exactAccrual > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError("FMP_ROI_AMOUNT_OVERFLOW");
  const uncappedAccrualMinor = Number(exactAccrual);
  const accruedMinor = Math.min(uncappedAccrualMinor, value.capRemainingMinor);
  return Object.freeze({
    mode: "synthetic_shadow_only",
    currency: value.currency,
    eligibleNetReceiptsMinor: value.eligibleNetReceiptsMinor,
    rateBps: value.rateBps,
    uncappedAccrualMinor,
    capAppliedMinor: value.capRemainingMinor,
    accruedMinor,
    payoutInstructionCreated: false,
  });
}
