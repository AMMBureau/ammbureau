import test from "node:test";
import assert from "node:assert/strict";
import { assertPartnerSupportContract } from "./partnerSupportContractPolicy.mjs";

const contract = (overrides = {}) => ({
  packageId: "community-support",
  version: 1,
  category: "donation",
  title: "Community Supporter",
  deliverables: ["Acknowledgement when requested", "Periodic programme update"],
  restriction: null,
  expiresAt: null,
  receiptRequired: true,
  reportingCadence: "quarterly",
  financialReturnPromised: false,
  repaymentTermsDocumented: false,
  memberDataAccess: false,
  safetyInfluence: false,
  moderationInfluence: false,
  verificationInfluence: false,
  matchingInfluence: false,
  ...overrides,
});

test("returns immutable versioned support contract with defensive deliverables", () => {
  const input = contract();
  const result = assertPartnerSupportContract(input);
  assert.equal(result.packageId, "community-support");
  assert.equal(result.version, 1);
  assert.equal(result.financialReturnPromised, false);
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.deliverables), true);
  input.deliverables[0] = "changed";
  assert.equal(result.deliverables[0], "Acknowledgement when requested");
});

test("accepts restricted grants only with an explicit restriction and documented reporting", () => {
  const result = assertPartnerSupportContract(contract({
    category: "grant",
    restriction: "Use only for the approved education programme",
    reportingCadence: "semiannual",
  }));
  assert.equal(result.restriction, "Use only for the approved education programme");
  assert.throws(() => assertPartnerSupportContract(contract({ category: "grant" })),
    /GRANT_RESTRICTION_REQUIRED/);
});

test("accepts recoverable grant only when repayment terms are documented", () => {
  assert.equal(assertPartnerSupportContract(contract({
    category: "recoverable_grant",
    repaymentTermsDocumented: true,
  })).category, "recoverable_grant");
  assert.throws(() => assertPartnerSupportContract(contract({
    category: "recoverable_grant",
  })), /REPAYMENT_TERMS_REQUIRED/);
});

test("rejects financial-return language and member trust/safety privileges", () => {
  assert.throws(() => assertPartnerSupportContract(contract({
    financialReturnPromised: true,
  })), /RETURN_PROHIBITED/);
  for (const key of ["memberDataAccess", "safetyInfluence", "moderationInfluence",
    "verificationInfluence", "matchingInfluence"]) {
    assert.throws(() => assertPartnerSupportContract(contract({ [key]: true })),
      /PRIVILEGE_PROHIBITED/);
  }
});

test("validates version, identifiers, title, expiry, receipt and reporting fields", () => {
  for (const version of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => assertPartnerSupportContract(contract({ version })), /VERSION_INVALID/);
  }
  for (const expiresAt of ["2026-02-30T00:00:00.000Z", "tomorrow", 123]) {
    assert.throws(() => assertPartnerSupportContract(contract({ expiresAt })), /EXPIRY_INVALID/);
  }
  assert.throws(() => assertPartnerSupportContract(contract({ receiptRequired: "yes" })),
    /RECEIPT_FLAG_INVALID/);
  assert.throws(() => assertPartnerSupportContract(contract({ reportingCadence: "daily" })),
    /REPORTING_CADENCE_INVALID/);
  assert.throws(() => assertPartnerSupportContract(contract({ reportingCadence: "annual" })),
    /DONATION_REPORTING_INVALID/);
});

test("rejects malformed, duplicate, oversized and accessor-backed deliverables", () => {
  for (const deliverables of [[], Array(21).fill("item"), ["same", "same"], [" padded "]]) {
    assert.throws(() => assertPartnerSupportContract(contract({ deliverables })),
      /DELIVERABLES_INVALID/);
  }
  const values = ["valid"];
  let calls = 0;
  Object.defineProperty(values, "0", {
    enumerable: true,
    configurable: true,
    get() { calls += 1; return "not safe"; },
  });
  assert.throws(() => assertPartnerSupportContract(contract({ deliverables: values })),
    /DELIVERABLES_INVALID/);
  assert.equal(calls, 0);
});

test("rejects unknown, inherited, accessor-backed and hostile contract properties", () => {
  assert.throws(() => assertPartnerSupportContract({ ...contract(), extra: true }),
    /CONTRACT_INVALID/);
  assert.throws(() => assertPartnerSupportContract(Object.assign(
    Object.create({ inherited: true }), contract())), /CONTRACT_INVALID/);
  let calls = 0;
  const accessor = contract();
  Object.defineProperty(accessor, "title", {
    enumerable: true,
    get() { calls += 1; return "unsafe"; },
  });
  assert.throws(() => assertPartnerSupportContract(accessor), /CONTRACT_INVALID/);
  assert.equal(calls, 0);
  const hostile = new Proxy(contract(), { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => assertPartnerSupportContract(hostile), /CONTRACT_INVALID/);
});
