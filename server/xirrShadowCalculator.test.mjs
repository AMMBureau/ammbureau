import test from "node:test";
import assert from "node:assert/strict";
import { calculateSyntheticXirrShadow } from "./xirrShadowCalculator.mjs";

const scenario = (overrides = {}) => ({
  scenarioId: "xirr-scenario-001",
  formulaVersion: "fmp-xirr-v1",
  currency: "UGX",
  syntheticOnly: true,
  cashFlows: [
    { date: "2025-01-01", amountMinor: -100000 },
    { date: "2026-01-01", amountMinor: 110000 },
  ],
  ...overrides,
});

test("calculates a reproducible Actual/365 Fixed annualized shadow rate", () => {
  const result = calculateSyntheticXirrShadow(scenario());
  assert.equal(result.mode, "synthetic_shadow_only");
  assert.equal(result.dayCountConvention, "Actual/365 Fixed");
  assert.equal(result.annualizedRatePpm, 100000);
  assert.equal(result.baseDate, "2025-01-01");
  assert.equal(result.terminalDate, "2026-01-01");
  assert.equal(result.cashFlowCount, 2);
  assert.deepEqual(result, calculateSyntheticXirrShadow(scenario()));
});

test("is independent of cash-flow input order", () => {
  const value = scenario();
  const reversed = { ...value, cashFlows: [...value.cashFlows].reverse() };
  assert.deepEqual(calculateSyntheticXirrShadow(value), calculateSyntheticXirrShadow(reversed));
});

test("supports a negative annualized result when the bounded root exists", () => {
  const result = calculateSyntheticXirrShadow(scenario({
    cashFlows: [
      { date: "2025-01-01", amountMinor: -100000 },
      { date: "2026-01-01", amountMinor: 90000 },
    ],
  }));
  assert.ok(result.annualizedRatePpm < 0);
});

test("rejects non-synthetic, invalid and unbounded cash-flow scenarios", () => {
  assert.throws(() => calculateSyntheticXirrShadow(scenario({ syntheticOnly: false })),
    /SYNTHETIC_ONLY_REQUIRED/);
  assert.throws(() => calculateSyntheticXirrShadow(scenario({ cashFlows: [
    { date: "2025-02-30", amountMinor: -100 },
    { date: "2026-01-01", amountMinor: 110 },
  ] })), /CASH_FLOW_INVALID/);
  assert.throws(() => calculateSyntheticXirrShadow(scenario({ cashFlows: [
    { date: "2025-01-01", amountMinor: -100 },
    { date: "2026-01-01", amountMinor: -110 },
  ] })), /SIGNED_FLOWS_REQUIRED/);
  assert.throws(() => calculateSyntheticXirrShadow(scenario({ cashFlows: [
    { date: "2025-01-01", amountMinor: -100 },
    { date: "2025-06-01", amountMinor: 50 },
    { date: "2026-01-01", amountMinor: -25 },
  ] })), /MULTIPLE_SIGN_CHANGES_UNSUPPORTED/);
  assert.throws(() => calculateSyntheticXirrShadow(scenario({ cashFlows: [
    { date: "2025-01-01", amountMinor: -100 },
    { date: "2025-01-01", amountMinor: 110 },
  ] })), /DATE_SPAN_REQUIRED/);
});

test("rejects accessors, proxies, sparse arrays and extra fields", () => {
  const flow = { date: "2025-01-01", amountMinor: -100 };
  Object.defineProperty(flow, "amountMinor", { enumerable: true, get() {
    throw new Error("must not execute");
  } });
  assert.throws(() => calculateSyntheticXirrShadow(scenario({
    cashFlows: [flow, { date: "2026-01-01", amountMinor: 110 }],
  })), /CASH_FLOW_INVALID/);
  const hostile = new Proxy(scenario(), { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => calculateSyntheticXirrShadow(hostile), /SCENARIO_INVALID/);
  assert.throws(() => calculateSyntheticXirrShadow({ ...scenario(), extra: true }),
    /SCENARIO_INVALID/);
  const sparse = [];
  sparse.length = 2;
  assert.throws(() => calculateSyntheticXirrShadow(scenario({ cashFlows: sparse })),
    /CASH_FLOWS_INVALID/);
});
