const SCENARIO_KEYS = [
  "scenarioId", "formulaVersion", "currency", "calculationDate", "syntheticOnly",
  "grossRevenueMinor", "refundsMinor", "eligibleCostsMinor", "feesMinor",
  "withholdingMinor", "reserveMinor", "distributablePoolMinor", "partners",
];
const PARTNER_KEYS = [
  "partnerId", "contractVersion", "method", "shareBps",
  "principalOutstandingMinor", "capRemainingMinor",
];
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CURRENCY = /^[A-Z]{3}$/;
const METHODS = new Set(["revenue_share", "profit_share", "principal_repayment"]);
const FORMULA_VERSION = "fmp-shadow-v1";
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);

function snapshotRecord(value, keys) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const ownKeys = Reflect.ownKeys(value);
    if (ownKeys.length !== keys.length || ownKeys.some(key =>
      typeof key !== "string" || !keys.includes(key))) return null;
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

function snapshotArray(value, maxLength, minLength = 0) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
    const descriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!descriptor || !Object.hasOwn(descriptor, "value") ||
        !Number.isSafeInteger(descriptor.value) || descriptor.value < minLength ||
        descriptor.value > maxLength) return null;
    const length = descriptor.value;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1 || keys.some(key => key !== "length" &&
      (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) return null;
    const values = [];
    for (let index = 0; index < length; index += 1) {
      const item = Object.getOwnPropertyDescriptor(value, String(index));
      if (!item || !Object.hasOwn(item, "value") || !item.enumerable) return null;
      values.push(item.value);
    }
    return values;
  } catch {
    return null;
  }
}

function minorUnits(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = Date.parse(value + "T00:00:00.000Z");
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === value;
}

function minBigInt(...values) {
  return values.reduce((smallest, value) => value < smallest ? value : smallest);
}

// Identifier ordering must not depend on host locale or ICU configuration.
function compareIdentifiers(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

/**
 * Deterministic, synthetic-only FMP shadow allocation.
 * This calculates illustrative accrual targets, not a legally owed return,
 * distributable profit opinion, accounting posting, statement, or payout.
 */
export function calculateSyntheticRoiShadow(input) {
  const scenario = snapshotRecord(input, SCENARIO_KEYS);
  if (!scenario) throw new TypeError("FMP_ROI_SCENARIO_INVALID");
  if (typeof scenario.scenarioId !== "string" || !IDENTIFIER.test(scenario.scenarioId)) {
    throw new TypeError("FMP_ROI_SCENARIO_ID_INVALID");
  }
  if (scenario.formulaVersion !== FORMULA_VERSION) throw new Error("FMP_ROI_FORMULA_VERSION_UNSUPPORTED");
  if (typeof scenario.currency !== "string" || !CURRENCY.test(scenario.currency)) {
    throw new TypeError("FMP_ROI_CURRENCY_INVALID");
  }
  if (!validDate(scenario.calculationDate)) throw new TypeError("FMP_ROI_DATE_INVALID");
  if (scenario.syntheticOnly !== true) throw new Error("FMP_ROI_SYNTHETIC_ONLY_REQUIRED");

  for (const field of [
    "grossRevenueMinor", "refundsMinor", "eligibleCostsMinor", "feesMinor",
    "withholdingMinor", "reserveMinor", "distributablePoolMinor",
  ]) {
    if (!minorUnits(scenario[field])) throw new TypeError("FMP_ROI_AMOUNT_INVALID:" + field);
  }
  if (scenario.refundsMinor > scenario.grossRevenueMinor) {
    throw new Error("FMP_ROI_REFUNDS_EXCEED_REVENUE");
  }

  const rawPartners = snapshotArray(scenario.partners, 100, 1);
  if (!rawPartners) throw new TypeError("FMP_ROI_PARTNERS_INVALID");
  const seen = new Set();
  const revenueBase = BigInt(scenario.grossRevenueMinor) -
    BigInt(scenario.refundsMinor) - BigInt(scenario.feesMinor) -
    BigInt(scenario.withholdingMinor);
  const profitBase = revenueBase - BigInt(scenario.eligibleCostsMinor) -
    BigInt(scenario.reserveMinor);
  const availablePool = minBigInt(
    BigInt(scenario.distributablePoolMinor),
    profitBase > 0n ? profitBase : 0n,
  );

  const targets = rawPartners.map(raw => {
    const partner = snapshotRecord(raw, PARTNER_KEYS);
    if (!partner) throw new TypeError("FMP_ROI_PARTNER_INVALID");
    if (typeof partner.partnerId !== "string" || !IDENTIFIER.test(partner.partnerId) ||
        seen.has(partner.partnerId)) throw new TypeError("FMP_ROI_PARTNER_ID_INVALID");
    seen.add(partner.partnerId);
    if (!Number.isSafeInteger(partner.contractVersion) || partner.contractVersion < 1) {
      throw new TypeError("FMP_ROI_CONTRACT_VERSION_INVALID");
    }
    if (!METHODS.has(partner.method)) throw new TypeError("FMP_ROI_METHOD_INVALID");
    if (!minorUnits(partner.principalOutstandingMinor) ||
        !minorUnits(partner.capRemainingMinor)) throw new TypeError("FMP_ROI_PARTNER_LIMIT_INVALID");

    let rawTarget = 0n;
    if (partner.method === "revenue_share" || partner.method === "profit_share") {
      if (!Number.isSafeInteger(partner.shareBps) || partner.shareBps < 0 || partner.shareBps > 10000 ||
          partner.principalOutstandingMinor !== 0) {
        throw new TypeError("FMP_ROI_SHARE_TERMS_INVALID");
      }
      const base = partner.method === "revenue_share"
        ? (revenueBase > 0n ? revenueBase : 0n)
        : (profitBase > 0n ? profitBase : 0n);
      rawTarget = base * BigInt(partner.shareBps) / 10000n;
    } else {
      if (partner.shareBps !== 0) throw new TypeError("FMP_ROI_PRINCIPAL_TERMS_INVALID");
      rawTarget = BigInt(partner.principalOutstandingMinor);
    }

    const target = minBigInt(rawTarget, BigInt(partner.capRemainingMinor), availablePool);
    return {
      partnerId: partner.partnerId,
      contractVersion: partner.contractVersion,
      method: partner.method,
      target,
      wasCapped: rawTarget > target,
    };
  });

  const totalTarget = targets.reduce((sum, item) => sum + item.target, 0n);
  const scaleToPool = totalTarget > availablePool && totalTarget > 0n;
  const allocations = targets.map(item => {
    const numerator = scaleToPool ? item.target * availablePool : item.target;
    const denominator = scaleToPool ? totalTarget : 1n;
    const allocated = numerator / denominator;
    const remainder = scaleToPool ? numerator % denominator : 0n;
    return { ...item, allocated, remainder };
  });

  if (scaleToPool) {
    let remaining = availablePool - allocations.reduce((sum, item) => sum + item.allocated, 0n);
    const remainderOrder = allocations
      .filter(item => item.remainder > 0n)
      .slice()
      .sort((a, b) => a.remainder === b.remainder
        ? compareIdentifiers(a.partnerId, b.partnerId)
        : (a.remainder > b.remainder ? -1 : 1));
    for (const item of remainderOrder) {
      if (remaining === 0n) break;
      item.allocated += 1n;
      remaining -= 1n;
    }
  }

  const allocatedTotal = allocations.reduce((sum, item) => sum + item.allocated, 0n);
  if (allocatedTotal > availablePool || allocatedTotal > MAX_SAFE) {
    throw new Error("FMP_ROI_ALLOCATION_INVARIANT_FAILED");
  }

  return Object.freeze({
    scenarioId: scenario.scenarioId,
    formulaVersion: FORMULA_VERSION,
    currency: scenario.currency,
    calculationDate: scenario.calculationDate,
    mode: "synthetic_shadow_only",
    revenueShareBaseMinor: Number(revenueBase > 0n ? revenueBase : 0n),
    profitBaseMinor: Number(profitBase > 0n ? profitBase : 0n),
    availablePoolMinor: Number(availablePool),
    requestedTotalMinor: totalTarget.toString(),
    allocatedTotalMinor: Number(allocatedTotal),
    unallocatedPoolMinor: Number(availablePool - allocatedTotal),
    allocations: Object.freeze(allocations
      .sort((a, b) => compareIdentifiers(a.partnerId, b.partnerId))
      .map(item => Object.freeze({
        partnerId: item.partnerId,
        contractVersion: item.contractVersion,
        method: item.method,
        targetMinor: Number(item.target),
        allocatedMinor: Number(item.allocated),
        cappedOrProrated: item.wasCapped || item.allocated < item.target,
      }))),
  });
}
