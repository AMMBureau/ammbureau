import test from "node:test";
import assert from "node:assert/strict";
import { assertNonReturnSupportPackage } from "./partnerSupportPackagePolicy.mjs";

const packageInput = (overrides = {}) => ({
  category: "sponsorship",
  financialReturnPromised: false,
  repaymentTermsDocumented: false,
  memberDataAccess: false,
  safetyInfluence: false,
  moderationInfluence: false,
  verificationInfluence: false,
  matchingInfluence: false,
  ...overrides,
});

test("accepts distinct non-return support categories and freezes the policy result", () => {
  for (const category of ["donation", "grant", "sponsorship", "in_kind"]) {
    const result = assertNonReturnSupportPackage(packageInput({ category }));
    assert.equal(result.category, category);
    assert.equal(result.financialReturnPromised, false);
    assert.equal(Object.isFrozen(result), true);
  }
  assert.equal(assertNonReturnSupportPackage(packageInput({
    category: "recoverable_grant",
    repaymentTermsDocumented: true,
  })).category, "recoverable_grant");
});

test("rejects investment and unknown categories from the non-return package path", () => {
  for (const category of ["investment", "equity", "revenue_share", "unknown", null]) {
    assert.throws(() => assertNonReturnSupportPackage(packageInput({ category })), /CATEGORY_INVALID/);
  }
});

test("prohibits return promises and partner privileges over member trust/safety", () => {
  assert.throws(() => assertNonReturnSupportPackage(packageInput({ financialReturnPromised: true })), /RETURN_PROHIBITED/);
  for (const key of ["memberDataAccess", "safetyInfluence", "moderationInfluence", "verificationInfluence", "matchingInfluence"]) {
    assert.throws(() => assertNonReturnSupportPackage(packageInput({ [key]: true })), /PRIVILEGE_PROHIBITED/);
  }
});

test("requires documented repayment terms only for recoverable grants", () => {
  assert.throws(() => assertNonReturnSupportPackage(packageInput({ category: "recoverable_grant" })), /REPAYMENT_TERMS_REQUIRED/);
  assert.throws(() => assertNonReturnSupportPackage(packageInput({ repaymentTermsDocumented: true })), /REPAYMENT_TERMS_NOT_APPLICABLE/);
});

test("rejects unknown, missing, inherited, accessor-backed and hostile proxy fields", () => {
  assert.throws(() => assertNonReturnSupportPackage({ ...packageInput(), tenantId: "other" }), /PACKAGE_INVALID/);
  const missing = packageInput();
  delete missing.category;
  assert.throws(() => assertNonReturnSupportPackage(missing), /PACKAGE_INVALID/);
  assert.throws(() => assertNonReturnSupportPackage(Object.assign(Object.create({ elevated: true }), packageInput())), /PACKAGE_INVALID/);
  let calls = 0;
  const accessor = packageInput();
  Object.defineProperty(accessor, "category", { enumerable: true, get() { calls += 1; return "sponsorship"; } });
  assert.throws(() => assertNonReturnSupportPackage(accessor), /PACKAGE_INVALID/);
  assert.equal(calls, 0);
  const hostile = new Proxy(packageInput(), { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => assertNonReturnSupportPackage(hostile), /PACKAGE_INVALID/);
});
