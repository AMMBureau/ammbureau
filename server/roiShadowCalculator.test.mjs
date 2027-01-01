import test from "node:test";
import assert from "node:assert/strict";
import { calculateSyntheticRoiShadow } from "./roiShadowCalculator.mjs";

const partner = (overrides = {}) => ({
  partnerId: "partner-a",
  contractVersion: 1,
  method: "profit_share",
  shareBps: 2500,
  principalOutstandingMinor: 0,
  capRemainingMinor: 100000,
  ...overrides,
});

const scenario = (overrides = {}) => ({
  scenarioId: "scenario-001",
  formulaVersion: "fmp-shadow-v1",
  currency: "EUR",
  calculationDate: "2026-12-29",
  syntheticOnly: true,
  grossRevenueMinor: 100000,
  refundsMinor: 5000,
  eligibleCostsMinor: 20000,
  feesMinor: 1000,
  withholdingMinor: 0,
  reserveMinor: 4000,
  distributablePoolMinor: 70000,
  partners: [partner()],
  ...overrides,
});

test("calculates versioned profit-share shadow target from a bounded synthetic pool", () => {
  const result = calculateSyntheticRoiShadow(scenario());
  assert.equal(result.mode, "synthetic_shadow_only");
  assert.equal(result.formulaVersion, "fmp-shadow-v1");
  assert.equal(result.revenueShareBaseMinor, 94000);
  assert.equal(result.profitBaseMinor, 70000);
  assert.equal(result.availablePoolMinor, 70000);
  assert.equal(result.allocations[0].targetMinor, 17500);
  assert.equal(result.allocatedTotalMinor, 17500);
  assert.equal(result.unallocatedPoolMinor, 52500);
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.allocations), true);
  assert.equal(Object.isFrozen(result.allocations[0]), true);
});

test("calculates revenue share separately from profit share and principal repayment", () => {
  const result = calculateSyntheticRoiShadow(scenario({
    partners: [
      partner({ partnerId: "revenue", method: "revenue_share", shareBps: 1000 }),
      partner({ partnerId: "profit", method: "profit_share", shareBps: 2000 }),
      partner({ partnerId: "principal", method: "principal_repayment", shareBps: 0,
        principalOutstandingMinor: 12000, capRemainingMinor: 9000 }),
    ],
  }));
  const byId = Object.fromEntries(result.allocations.map(item => [item.partnerId, item]));
  assert.equal(byId.revenue.targetMinor, 9400);
  assert.equal(byId.profit.targetMinor, 14000);
  assert.equal(byId.principal.targetMinor, 9000);
  assert.equal(result.allocatedTotalMinor, 32400);
});

test("prorates over-subscribed allocations deterministically and never exceeds the pool", () => {
  const input = scenario({
    distributablePoolMinor: 10,
    eligibleCostsMinor: 0,
    reserveMinor: 0,
    partners: [
      partner({ partnerId: "b", shareBps: 10000, capRemainingMinor: 10 }),
      partner({ partnerId: "a", shareBps: 10000, capRemainingMinor: 10 }),
      partner({ partnerId: "c", shareBps: 10000, capRemainingMinor: 10 }),
    ],
  });
  const first = calculateSyntheticRoiShadow(input);
  const second = calculateSyntheticRoiShadow(input);
  assert.deepEqual(first, second);
  assert.equal(first.allocatedTotalMinor, 10);
  assert.deepEqual(first.allocations.map(item => [item.partnerId, item.allocatedMinor]),
    [["a", 4], ["b", 3], ["c", 3]]);
});


test("uses locale-independent identifier ordering when distributing equal remainders", () => {
  const result = calculateSyntheticRoiShadow(scenario({
    grossRevenueMinor: 2,
    refundsMinor: 0,
    eligibleCostsMinor: 0,
    feesMinor: 0,
    withholdingMinor: 0,
    reserveMinor: 0,
    distributablePoolMinor: 2,
    partners: [
      partner({ partnerId: "a", shareBps: 10000, capRemainingMinor: 2 }),
      partner({ partnerId: "B", shareBps: 10000, capRemainingMinor: 2 }),
      partner({ partnerId: "c", shareBps: 10000, capRemainingMinor: 2 }),
    ],
  }));
  assert.deepEqual(result.allocations.map(item => [item.partnerId, item.allocatedMinor]), [
    ["B", 1], ["a", 1], ["c", 0],
  ]);
  assert.equal(result.allocatedTotalMinor, 2);
});

test("applies per-partner caps and reports unallocated pool", () => {
  const result = calculateSyntheticRoiShadow(scenario({
    partners: [partner({ shareBps: 10000, capRemainingMinor: 1000 })],
  }));
  assert.equal(result.allocations[0].targetMinor, 1000);
  assert.equal(result.allocations[0].allocatedMinor, 1000);
  assert.equal(result.allocations[0].cappedOrProrated, true);
  assert.equal(result.unallocatedPoolMinor, 69000);
});

test("uses integer arithmetic for large safe minor-unit amounts without floating point", () => {
  const result = calculateSyntheticRoiShadow(scenario({
    grossRevenueMinor: Number.MAX_SAFE_INTEGER,
    refundsMinor: 0,
    eligibleCostsMinor: 0,
    feesMinor: 0,
    withholdingMinor: 0,
    reserveMinor: 0,
    distributablePoolMinor: Number.MAX_SAFE_INTEGER,
    partners: [partner({ shareBps: 3333, capRemainingMinor: Number.MAX_SAFE_INTEGER })],
  }));
  assert.equal(result.allocations[0].targetMinor,
    Number((BigInt(Number.MAX_SAFE_INTEGER) * 3333n) / 10000n));
});

test("rejects non-synthetic, unsupported-version, malformed and unsafe scenarios", () => {
  assert.throws(() => calculateSyntheticRoiShadow(scenario({ syntheticOnly: false })),
    /SYNTHETIC_ONLY_REQUIRED/);
  assert.throws(() => calculateSyntheticRoiShadow(scenario({ formulaVersion: "future" })),
    /FORMULA_VERSION_UNSUPPORTED/);
  assert.throws(() => calculateSyntheticRoiShadow(scenario({ calculationDate: "2026-02-30" })),
    /DATE_INVALID/);
  assert.throws(() => calculateSyntheticRoiShadow(scenario({ grossRevenueMinor: 1.5 })),
    /AMOUNT_INVALID/);
  assert.throws(() => calculateSyntheticRoiShadow(scenario({ refundsMinor: 100001 })),
    /REFUNDS_EXCEED_REVENUE/);
  assert.throws(() => calculateSyntheticRoiShadow(scenario({ partners: [] })),
    /PARTNERS_INVALID/);
  assert.throws(() => calculateSyntheticRoiShadow(scenario({ partners: [
    partner(), partner(),
  ] })), /PARTNER_ID_INVALID/);
  assert.throws(() => calculateSyntheticRoiShadow(scenario({ partners: [
    partner({ method: "contribution_distribution" }),
  ] })), /METHOD_INVALID/);
});

test("rejects invalid partner terms, duplicate IDs and invalid share/principal combinations", () => {
  for (const shareBps of [-1, 10001, 1.5]) {
    assert.throws(() => calculateSyntheticRoiShadow(scenario({
      partners: [partner({ shareBps })],
    })), /SHARE_TERMS_INVALID/);
  }
  assert.throws(() => calculateSyntheticRoiShadow(scenario({
    partners: [partner({ method: "principal_repayment", shareBps: 1,
      principalOutstandingMinor: 100 })],
  })), /PRINCIPAL_TERMS_INVALID/);
  assert.throws(() => calculateSyntheticRoiShadow(scenario({
    partners: [partner({ method: "revenue_share", principalOutstandingMinor: 1 })],
  })), /SHARE_TERMS_INVALID/);
  assert.throws(() => calculateSyntheticRoiShadow(scenario({
    partners: [partner({ contractVersion: 0 })],
  })), /CONTRACT_VERSION_INVALID/);
});

test("rejects accessors, hostile proxies, sparse arrays and unexpected object keys without invoking getters", () => {
  let calls = 0;
  const badPartner = partner();
  Object.defineProperty(badPartner, "shareBps", {
    enumerable: true,
    get() { calls += 1; return 100; },
  });
  assert.throws(() => calculateSyntheticRoiShadow(scenario({ partners: [badPartner] })),
    /PARTNER_INVALID/);
  assert.equal(calls, 0);

  const sparse = [];
  sparse.length = 1;
  assert.throws(() => calculateSyntheticRoiShadow(scenario({ partners: sparse })),
    /PARTNERS_INVALID/);

  assert.throws(() => calculateSyntheticRoiShadow({ ...scenario(), extra: true }),
    /SCENARIO_INVALID/);
  const hostile = new Proxy(scenario(), { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => calculateSyntheticRoiShadow(hostile), /SCENARIO_INVALID/);
});

test("returns defensive results unaffected by later source mutation", () => {
  const input = scenario();
  const result = calculateSyntheticRoiShadow(input);
  input.partners[0].capRemainingMinor = 0;
  assert.equal(result.allocations[0].allocatedMinor, 17500);
});
