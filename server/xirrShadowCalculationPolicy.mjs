const INPUT_KEYS = ["currency", "cashFlows"];
const FLOW_KEYS = ["date", "amountMinor"];
const DAY_MS = 86_400_000;
const MIN_RATE = -0.999999;
const MAX_RATE = 1_000_000;
const MAX_ITERATIONS = 256;

function snapshotRecord(value, keys, code) {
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

function snapshotFlows(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 2 || lengthDescriptor.value > 500) return null;
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1 || keys.some(key => key !== "length" &&
        (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) return null;
    const flows = [];
    for (let i = 0; i < length; i += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(i));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
      const flow = snapshotRecord(descriptor.value, FLOW_KEYS, "FMP_XIRR_FLOW_INVALID");
      if (!flow) return null;
      flows.push(flow);
    }
    return flows;
  } catch {
    return null;
  }
}

function parseDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const timestamp = Date.parse(value + "T00:00:00.000Z");
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) return null;
  return timestamp;
}

function netPresentValue(rate, flows, baseDate) {
  const factor = 1 + rate;
  let total = 0;
  for (const flow of flows) {
    const years = (flow.timestamp - baseDate) / DAY_MS / 365;
    total += flow.amountMinor / Math.pow(factor, years);
  }
  return total;
}

/**
 * Computes an annualised XIRR from dated synthetic cash flows.
 * Convention: partner contributions are negative; partner distributions are positive.
 * Requires contributions before distributions (one sign transition) to avoid ambiguous
 * multiple-root cash-flow schedules. Fees, withholding, FX and reserves must already be
 * reflected in the supplied dated net cash flows under the relevant contract.
 *
 * This calculator is a reporting primitive only: no legal classification, forecast,
 * accrual, payment instruction or payout is produced.
 */
export function calculateXirrShadow(input) {
  const value = snapshotRecord(input, INPUT_KEYS, "FMP_XIRR_INPUT_INVALID");
  if (!value) throw new TypeError("FMP_XIRR_INPUT_INVALID");
  if (typeof value.currency !== "string" || !/^[A-Z]{3}$/.test(value.currency)) {
    throw new TypeError("FMP_XIRR_CURRENCY_INVALID");
  }
  const rawFlows = snapshotFlows(value.cashFlows);
  if (!rawFlows) throw new TypeError("FMP_XIRR_FLOWS_INVALID");

  const flows = [];
  let sawPositive = false;
  let previousDate = -Infinity;
  let contributionsMinor = 0;
  let distributionsMinor = 0;

  for (const raw of rawFlows) {
    const timestamp = parseDate(raw.date);
    if (timestamp === null || timestamp <= previousDate) throw new TypeError("FMP_XIRR_DATE_ORDER_INVALID");
    previousDate = timestamp;
    if (!Number.isSafeInteger(raw.amountMinor) || raw.amountMinor === 0) {
      throw new TypeError("FMP_XIRR_AMOUNT_INVALID");
    }
    if (raw.amountMinor > 0) {
      sawPositive = true;
      distributionsMinor += raw.amountMinor;
    } else {
      if (sawPositive) throw new Error("FMP_XIRR_MULTIPLE_SIGN_TRANSITIONS");
      contributionsMinor += Math.abs(raw.amountMinor);
    }
    if (!Number.isSafeInteger(contributionsMinor) || !Number.isSafeInteger(distributionsMinor)) {
      throw new RangeError("FMP_XIRR_TOTAL_OVERFLOW");
    }
    flows.push({ timestamp, amountMinor: raw.amountMinor });
  }

  if (contributionsMinor <= 0 || distributionsMinor <= 0) {
    throw new Error("FMP_XIRR_REQUIRES_CONTRIBUTIONS_AND_DISTRIBUTIONS");
  }
  const baseDate = flows[0].timestamp;
  let low = MIN_RATE;
  let high = 1;
  const lowNpv = netPresentValue(low, flows, baseDate);
  if (!(lowNpv > 0)) throw new Error("FMP_XIRR_LOWER_BOUND_NOT_BRACKETED");
  let highNpv = netPresentValue(high, flows, baseDate);
  while (highNpv > 0 && high < MAX_RATE) {
    high = Math.min(MAX_RATE, high * 2 + 1);
    highNpv = netPresentValue(high, flows, baseDate);
  }
  if (!(highNpv <= 0)) throw new Error("FMP_XIRR_ROOT_NOT_BRACKETED");

  for (let i = 0; i < MAX_ITERATIONS; i += 1) {
    const mid = low + (high - low) / 2;
    const valueAtMid = netPresentValue(mid, flows, baseDate);
    if (valueAtMid > 0) low = mid;
    else high = mid;
    if (high - low <= 1e-12 * Math.max(1, Math.abs(mid))) break;
  }

  const xirr = low + (high - low) / 2;
  if (!Number.isFinite(xirr)) throw new RangeError("FMP_XIRR_RESULT_INVALID");
  return Object.freeze({
    mode: "synthetic_shadow_only",
    metric: "xirr",
    currency: value.currency,
    annualisedRate: xirr,
    annualisedPercent: xirr * 100,
    contributionsMinor,
    distributionsMinor,
    netCashFlowMinor: distributionsMinor - contributionsMinor,
    firstCashFlowDate: rawFlows[0].date,
    lastCashFlowDate: rawFlows[rawFlows.length - 1].date,
    cashFlowCount: flows.length,
    cashFlowConvention: "negative_contribution_positive_distribution",
    payoutInstructionCreated: false,
    forecastCreated: false,
  });
}
