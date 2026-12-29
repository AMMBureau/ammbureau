import test from "node:test";
import assert from "node:assert/strict";
import { calculateXirrShadow } from "./xirrShadowCalculationPolicy.mjs";

const flows = (overrides = {}) => ({
  currency: "EUR",
  cashFlows: [
    { date: "2025-01-01", amountMinor: -100_000 },
    { date: "2026-01-01", amountMinor: 110_000 },
  ],
  ...overrides,
});

test("computes a reproducible annualised return for dated annual cash flows", () => {
  const result = calculateXirrShadow(flows());
  assert.ok(Math.abs(result.annualisedRate - 0.1) < 0.0001);
  assert.ok(Math.abs(result.annualisedPercent - 10) < 0.01);
  assert.equal(result.metric, "xirr");
  assert.equal(result.mode, "synthetic_shadow_only");
  assert.equal(result.contributionsMinor, 100_000);
  assert.equal(result.distributionsMinor, 110_000);
  assert.equal(result.netCashFlowMinor, 10_000);
  assert.equal(result.payoutInstructionCreated, false);
  assert.equal(result.forecastCreated, false);
  assert.equal(Object.isFrozen(result), true);
  assert.deepEqual(calculateXirrShadow(flows()), result);
});

test("supports multiple contributions followed by multiple distributions", () => {
  const result = calculateXirrShadow(flows({ cashFlows: [
    { date: "2025-01-01", amountMinor: -60_000 },
    { date: "2025-07-01", amountMinor: -40_000 },
    { date: "2026-01-01", amountMinor: 50_000 },
    { date: "2026-07-01", amountMinor: 60_000 },
  ] }));
  assert.ok(Number.isFinite(result.annualisedRate));
  assert.equal(result.contributionsMinor, 100_000);
  assert.equal(result.distributionsMinor, 110_000);
  assert.equal(result.cashFlowCount, 4);
});

test("rejects missing contributions, missing distributions and ambiguous sign transitions", () => {
  assert.throws(() => calculateXirrShadow(flows({ cashFlows: [
    { date: "2025-01-01", amountMinor: 100 },
    { date: "2026-01-01", amountMinor: 200 },
  ] })), /REQUIRES_CONTRIBUTIONS_AND_DISTRIBUTIONS/);
  assert.throws(() => calculateXirrShadow(flows({ cashFlows: [
    { date: "2025-01-01", amountMinor: -100 },
    { date: "2026-01-01", amountMinor: -200 },
  ] })), /REQUIRES_CONTRIBUTIONS_AND_DISTRIBUTIONS/);
  assert.throws(() => calculateXirrShadow(flows({ cashFlows: [
    { date: "2025-01-01", amountMinor: -100 },
    { date: "2026-01-01", amountMinor: 150 },
    { date: "2027-01-01", amountMinor: -20 },
  ] })), /MULTIPLE_SIGN_TRANSITIONS/);
});

test("rejects invalid dates, duplicate dates and out-of-order cash flows", () => {
  for (const cashFlows of [
    [{ date: "2025-02-30", amountMinor: -100 }, { date: "2026-01-01", amountMinor: 120 }],
    [{ date: "2025-01-01", amountMinor: -100 }, { date: "2025-01-01", amountMinor: 120 }],
    [{ date: "2026-01-01", amountMinor: -100 }, { date: "2025-01-01", amountMinor: 120 }],
  ]) {
    assert.throws(() => calculateXirrShadow(flows({ cashFlows })), /DATE_ORDER_INVALID/);
  }
});

test("rejects invalid amounts, currency and malformed input", () => {
  for (const amountMinor of [0, 1.2, Number.MAX_SAFE_INTEGER + 1, NaN]) {
    assert.throws(() => calculateXirrShadow(flows({ cashFlows: [
      { date: "2025-01-01", amountMinor: -100 },
      { date: "2026-01-01", amountMinor },
    ] })), /AMOUNT_INVALID/);
  }
  assert.throws(() => calculateXirrShadow(flows({ currency: "eur" })), /CURRENCY_INVALID/);
  assert.throws(() => calculateXirrShadow({ ...flows(), extra: true }), /INPUT_INVALID/);
});

test("rejects accessor-backed and hostile cash-flow inputs without invoking getters", () => {
  let calls = 0;
  const flow = { date: "2025-01-01", amountMinor: -100 };
  Object.defineProperty(flow, "amountMinor", {
    enumerable: true,
    get() { calls += 1; return -100; },
  });
  assert.throws(() => calculateXirrShadow(flows({ cashFlows: [
    flow,
    { date: "2026-01-01", amountMinor: 120 },
  ] })), /FLOWS_INVALID/);
  assert.equal(calls, 0);
  const hostile = new Proxy([], { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => calculateXirrShadow(flows({ cashFlows: hostile })), /FLOWS_INVALID/);
});

test("rejects cash-flow schedules whose XIRR root is outside the supported bracket", () => {
  assert.throws(() => calculateXirrShadow(flows({ cashFlows: [
    { date: "2025-01-01", amountMinor: -Number.MAX_SAFE_INTEGER },
    { date: "2026-01-01", amountMinor: 1 },
  ] })), /LOWER_BOUND_NOT_BRACKETED/);
});
