import test from "node:test";
import assert from "node:assert/strict";
import { calculateRevenueShareShadow } from "./roiShadowCalculationPolicy.mjs";

const input = (overrides = {}) => ({
  eligibleNetReceiptsMinor: 2_000_000,
  rateBps: 500,
  capRemainingMinor: 500_000,
  currency: "EUR",
  ...overrides,
});

test("calculates deterministic, capped revenue-share accrual in integer minor units", () => {
  const result = calculateRevenueShareShadow(input());
  assert.equal(result.uncappedAccrualMinor, 100_000);
  assert.equal(result.accruedMinor, 100_000);
  assert.equal(result.mode, "synthetic_shadow_only");
  assert.equal(result.payoutInstructionCreated, false);
  assert.equal(Object.isFrozen(result), true);
  assert.deepEqual(calculateRevenueShareShadow(input()), result);
});

test("caps accrual and handles zero receipts, zero rate and exhausted cap", () => {
  assert.equal(calculateRevenueShareShadow(input({ capRemainingMinor: 10 })).accruedMinor, 10);
  assert.equal(calculateRevenueShareShadow(input({ eligibleNetReceiptsMinor: 0 })).accruedMinor, 0);
  assert.equal(calculateRevenueShareShadow(input({ rateBps: 0 })).accruedMinor, 0);
  assert.equal(calculateRevenueShareShadow(input({ capRemainingMinor: 0 })).accruedMinor, 0);
});

test("rejects invalid amounts, rates, currency and untrusted input shapes", () => {
  for (const eligibleNetReceiptsMinor of [-1, 1.1, Number.MAX_SAFE_INTEGER + 1, NaN]) {
    assert.throws(() => calculateRevenueShareShadow(input({ eligibleNetReceiptsMinor })), /AMOUNT_INVALID/);
  }
  for (const capRemainingMinor of [-1, 1.1, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => calculateRevenueShareShadow(input({ capRemainingMinor })), /AMOUNT_INVALID/);
  }
  for (const rateBps of [-1, 10_001, 1.5, NaN]) {
    assert.throws(() => calculateRevenueShareShadow(input({ rateBps })), /RATE_INVALID/);
  }
  for (const currency of ["eur", "EURO", ""]) {
    assert.throws(() => calculateRevenueShareShadow(input({ currency })), /CURRENCY_INVALID/);
  }
  assert.throws(() => calculateRevenueShareShadow({ ...input(), tenantId: "attacker" }), /INPUT_INVALID/);
});

test("rejects accessor-backed and hostile proxy inputs without invoking getters", () => {
  let calls = 0;
  const accessor = input();
  Object.defineProperty(accessor, "rateBps", { enumerable: true, get() { calls += 1; return 500; } });
  assert.throws(() => calculateRevenueShareShadow(accessor), /INPUT_INVALID/);
  assert.equal(calls, 0);
  const hostile = new Proxy(input(), { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => calculateRevenueShareShadow(hostile), /INPUT_INVALID/);
});

test("uses exact integer arithmetic when the intermediate product exceeds safe Number precision", () => {
  const eligibleNetReceiptsMinor = Number.MAX_SAFE_INTEGER;
  const rateBps = 9_999;
  const expected = Number((BigInt(eligibleNetReceiptsMinor) * BigInt(rateBps)) / 10_000n);
  const result = calculateRevenueShareShadow(input({
    eligibleNetReceiptsMinor,
    rateBps,
    capRemainingMinor: Number.MAX_SAFE_INTEGER,
  }));
  assert.equal(result.uncappedAccrualMinor, expected);
  assert.equal(result.accruedMinor, expected);
});
