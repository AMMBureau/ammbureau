const INPUT_KEYS = ["scenarioId", "formulaVersion", "currency", "syntheticOnly", "cashFlows"];
const FLOW_KEYS = ["date", "amountMinor"];
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CURRENCY = /^[A-Z]{3}$/;
const MIN_RATE = -0.99;
const MAX_RATE = 1000;
const ITERATIONS = 160;
const RATE_SCALE = 1_000_000;

function snapshotRecord(value, keys, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const ownKeys = Reflect.ownKeys(value);
    if (ownKeys.length !== keys.length || ownKeys.some(key => typeof key !== "string" || !keys.includes(key))) throw new Error();
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}

function snapshotArray(value, min, max, code) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new Error();
    const length = Object.getOwnPropertyDescriptor(value, "length")?.value;
    if (!Number.isSafeInteger(length) || length < min || length > max) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1 || keys.some(key => key !== "length" &&
      (typeof key !== "string" || !/^(0|[1-9]\\d*)$/.test(key) || Number(key) >= length))) throw new Error();
    const result = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      result.push(descriptor.value);
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}

function validDate(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const parsed = Date.parse(value + "T00:00:00.000Z");
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === value;
}

function compensatedSum(values) {
  let sum = 0;
  let correction = 0;
  for (const value of values) {
    const adjusted = value - correction;
    const next = sum + adjusted;
    correction = (next - sum) - adjusted;
    sum = next;
  }
  return sum;
}

function npvAtLogGrowth(logGrowth, flows, baseMillis, scale) {
  const terms = flows.map(flow => {
    const years = (flow.millis - baseMillis) / 86400000 / 365;
    return (flow.amountMinor / scale) * Math.exp(-logGrowth * years);
  });
  return compensatedSum(terms);
}

/**
 * Reproducible synthetic-only XIRR shadow report using Actual/365 Fixed.
 * Returns an annualized rate in parts per million; never creates accruals,
 * partner obligations, accounting entries, investor offers or payouts.
 */
export function calculateSyntheticXirrShadow(input) {
  const scenario = snapshotRecord(input, INPUT_KEYS, "FMP_XIRR_SCENARIO_INVALID");
  if (typeof scenario.scenarioId !== "string" || !IDENTIFIER.test(scenario.scenarioId)) {
    throw new TypeError("FMP_XIRR_SCENARIO_ID_INVALID");
  }
  if (scenario.formulaVersion !== "fmp-xirr-v1") throw new Error("FMP_XIRR_FORMULA_VERSION_UNSUPPORTED");
  if (typeof scenario.currency !== "string" || !CURRENCY.test(scenario.currency)) {
    throw new TypeError("FMP_XIRR_CURRENCY_INVALID");
  }
  if (scenario.syntheticOnly !== true) throw new Error("FMP_XIRR_SYNTHETIC_ONLY_REQUIRED");

  const rawFlows = snapshotArray(scenario.cashFlows, 2, 256, "FMP_XIRR_CASH_FLOWS_INVALID");
  const flows = rawFlows.map(raw => {
    const flow = snapshotRecord(raw, FLOW_KEYS, "FMP_XIRR_CASH_FLOW_INVALID");
    if (!validDate(flow.date) || !Number.isSafeInteger(flow.amountMinor) || flow.amountMinor === 0) {
      throw new TypeError("FMP_XIRR_CASH_FLOW_INVALID");
    }
    return { date: flow.date, millis: Date.parse(flow.date + "T00:00:00.000Z"), amountMinor: flow.amountMinor };
  }).sort((a, b) => a.millis - b.millis || a.amountMinor - b.amountMinor);

  if (flows[0].millis === flows[flows.length - 1].millis) {
    throw new Error("FMP_XIRR_DATE_SPAN_REQUIRED");
  }
  const signs = flows.map(flow => Math.sign(flow.amountMinor));
  if (!signs.includes(-1) || !signs.includes(1)) throw new Error("FMP_XIRR_SIGNED_FLOWS_REQUIRED");
  let signChanges = 0;
  for (let index = 1; index < signs.length; index += 1) {
    if (signs[index] !== signs[index - 1]) signChanges += 1;
  }
  if (signChanges !== 1) throw new Error("FMP_XIRR_MULTIPLE_SIGN_CHANGES_UNSUPPORTED");

  const scale = flows.reduce((max, flow) => Math.max(max, Math.abs(flow.amountMinor)), 0);
  const baseMillis = flows[0].millis;
  const lower = Math.log1p(MIN_RATE);
  const upper = Math.log1p(MAX_RATE);
  let lowerValue = npvAtLogGrowth(lower, flows, baseMillis, scale);
  let upperValue = npvAtLogGrowth(upper, flows, baseMillis, scale);
  if (!Number.isFinite(lowerValue) || !Number.isFinite(upperValue) ||
      lowerValue === 0 || upperValue === 0 || Math.sign(lowerValue) === Math.sign(upperValue)) {
    throw new Error("FMP_XIRR_ROOT_OUT_OF_BOUNDS");
  }

  for (let index = 0; index < ITERATIONS; index += 1) {
    const middle = (lower + upper) / 2;
    const middleValue = npvAtLogGrowth(middle, flows, baseMillis, scale);
    if (!Number.isFinite(middleValue)) throw new Error("FMP_XIRR_NUMERIC_FAILURE");
    if (middleValue === 0) {
      lowerValue = 0;
      upperValue = 0;
      break;
    }
    if (Math.sign(middleValue) === Math.sign(lowerValue)) {
      // Move the lower bracket while preserving opposite endpoint signs.
      lowerValue = middleValue;
      // Store the midpoint in the lower endpoint for the next iteration.
      // The scalar bracket is represented below by mutable local variables.
      var nextLower = middle;
      lower = nextLower;
    } else {
      upper = middle;
      upperValue = middleValue;
    }
  }

  const rate = Math.expm1((lower + upper) / 2);
  if (!Number.isFinite(rate) || rate <= MIN_RATE || rate > MAX_RATE) {
    throw new Error("FMP_XIRR_NUMERIC_FAILURE");
  }
  const annualizedRatePpm = Math.round(rate * RATE_SCALE);
  if (!Number.isSafeInteger(annualizedRatePpm)) throw new Error("FMP_XIRR_NUMERIC_FAILURE");

  return Object.freeze({
    scenarioId: scenario.scenarioId,
    formulaVersion: "fmp-xirr-v1",
    currency: scenario.currency,
    mode: "synthetic_shadow_only",
    dayCountConvention: "Actual/365 Fixed",
    baseDate: flows[0].date,
    terminalDate: flows[flows.length - 1].date,
    cashFlowCount: flows.length,
    annualizedRatePpm,
    annualizedRatePercent: annualizedRatePpm / 10000,
    minRateBoundPpm: Math.round(MIN_RATE * RATE_SCALE),
    maxRateBoundPpm: Math.round(MAX_RATE * RATE_SCALE),
    iterations: ITERATIONS,
  });
}
