import test from "node:test";
import assert from "node:assert/strict";
import { assertPackagePublicationTransition, assertPackageAcceptanceSnapshot } from "./fmpPackagePublicationPolicy.mjs";

const hash = "a".repeat(64);
const decision = (overrides = {}) => ({
  tenantId: "tenant-1", packageId: "community-supporter", version: 1, termsHash: hash,
  fromState: "draft", toState: "approved", authorId: "author-1", reviewerId: "reviewer-1",
  approverId: "approver-1", jurisdictionDecisionId: "jurisdiction-1",
  disclosureRef: "disclosure-1", actorId: "approver-1", reasonCode: null, ...overrides,
});

test("requires independent author, reviewer and approver plus jurisdiction and disclosure evidence", () => {
  const result = assertPackagePublicationTransition(decision());
  assert.equal(result.applied, false);
  assert.equal(result.fundsAccepted, false);
  assert.equal(result.auditRequired, true);
  assert.throws(() => assertPackagePublicationTransition(decision({ approverId: "author-1" })), /SEPARATION_OF_DUTIES_REQUIRED/);
  assert.throws(() => assertPackagePublicationTransition(decision({ jurisdictionDecisionId: null })), /JURISDICTION_APPROVAL_REQUIRED/);
  assert.throws(() => assertPackagePublicationTransition(decision({ disclosureRef: null })), /DISCLOSURE_REQUIRED/);
});

test("only the approver can publish an approved immutable terms version", () => {
  const result = assertPackagePublicationTransition(decision({
    fromState: "approved", toState: "published", actorId: "approver-1",
  }));
  assert.equal(result.termsHash, hash);
  assert.throws(() => assertPackagePublicationTransition(decision({
    fromState: "approved", toState: "published", actorId: "reviewer-1",
  })), /APPROVER_MUST_PUBLISH/);
});

test("enforces suspension, retirement and no resurrection from retirement", () => {
  assert.equal(assertPackagePublicationTransition(decision({
    fromState: "published", toState: "suspended", reasonCode: "policy_hold",
  })).toState, "suspended");
  assert.throws(() => assertPackagePublicationTransition(decision({
    fromState: "retired", toState: "published",
  })), /TRANSITION_FORBIDDEN/);
  assert.throws(() => assertPackagePublicationTransition(decision({
    fromState: "published", toState: "suspended",
  })), /REASON_REQUIRED/);
});

test("acceptance snapshot binds exact published version and terms hash without financial side effects", () => {
  const result = assertPackageAcceptanceSnapshot({
    tenantId: "tenant-1", packageId: "community-supporter", version: 2, termsHash: hash,
    packageState: "published", acceptedBy: "partner-1",
    acceptedAt: "2027-01-01T12:00:00.000Z", acceptanceEvidenceRef: "evidence-1",
  });
  assert.equal(result.immutable, true);
  assert.equal(result.fundsAccepted, false);
  assert.equal(result.receiptIssued, false);
  assert.equal(result.entitlementCreated, false);
  assert.throws(() => assertPackageAcceptanceSnapshot({
    tenantId: "tenant-1", packageId: "community-supporter", version: 2, termsHash: hash,
    packageState: "suspended", acceptedBy: "partner-1",
    acceptedAt: "2027-01-01T12:00:00.000Z", acceptanceEvidenceRef: "evidence-1",
  }), /PACKAGE_NOT_ACCEPTABLE/);
});

test("rejects malformed, inherited, extra and hostile inputs without invoking accessors", () => {
  const value = decision();
  const hostile = new Proxy(value, { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => assertPackagePublicationTransition(hostile), /TRANSITION_INVALID/);
  assert.throws(() => assertPackagePublicationTransition({ ...value, extra: true }), /TRANSITION_INVALID/);
  assert.throws(() => assertPackagePublicationTransition(Object.assign(Object.create({ inherited: true }), value)), /TRANSITION_INVALID/);
  let calls = 0;
  const accessor = decision();
  Object.defineProperty(accessor, "actorId", { enumerable: true, get() { calls += 1; return "approver-1"; } });
  assert.throws(() => assertPackagePublicationTransition(accessor), /TRANSITION_INVALID/);
  assert.equal(calls, 0);
});
