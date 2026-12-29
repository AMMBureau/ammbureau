import test from "node:test";
import assert from "node:assert/strict";
import { getFmpPackageCatalogue } from "./fmpPackageCatalogue.mjs";

test("activates all six non-return support packages in the catalogue", () => {
  const catalogue = getFmpPackageCatalogue();
  assert.equal(catalogue.supportPackages.length, 6);
  assert.deepEqual(catalogue.supportPackages.map(item => item.catalogueStatus), Array(6).fill("active"));
  assert.ok(catalogue.supportPackages.every(item => item.publicListing && item.enquiryEnabled));
  assert.ok(catalogue.supportPackages.every(item => item.financialReturn === false));
  assert.ok(catalogue.supportPackages.every(item => item.contributionAcceptance === false));
});

test("activates all six investment/financing instruments internally but keeps offers and payouts gated", () => {
  const catalogue = getFmpPackageCatalogue();
  assert.equal(catalogue.investmentInstruments.length, 6);
  assert.ok(catalogue.investmentInstruments.every(item => item.catalogueStatus === "active_internal"));
  assert.ok(catalogue.investmentInstruments.every(item => item.publicListing === false));
  assert.ok(catalogue.investmentInstruments.every(item => item.offerEnabled === false));
  assert.ok(catalogue.investmentInstruments.every(item => item.onboardingEnabled === false));
  assert.ok(catalogue.investmentInstruments.every(item => item.payoutEnabled === false));
  assert.ok(catalogue.investmentInstruments.every(item => item.approvalRequired.length >= 3));
});

test("global controls fail closed for all real money and investor operations", () => {
  const { controls } = getFmpPackageCatalogue();
  assert.equal(controls.realContributionAcceptance, false);
  assert.equal(controls.investmentSolicitation, false);
  assert.equal(controls.investorOnboarding, false);
  assert.equal(controls.roiEntitlementPosting, false);
  assert.equal(controls.walletRegistration, false);
  assert.equal(controls.automatedPayouts, false);
  assert.equal(controls.legalAndComplianceGateRequired, true);
});

test("returns deeply frozen catalogue snapshots", () => {
  const catalogue = getFmpPackageCatalogue();
  assert.ok(Object.isFrozen(catalogue));
  assert.ok(Object.isFrozen(catalogue.supportPackages));
  assert.ok(Object.isFrozen(catalogue.supportPackages[0]));
  assert.ok(Object.isFrozen(catalogue.investmentInstruments[0].approvalRequired));
});
