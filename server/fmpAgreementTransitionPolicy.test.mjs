import test from "node:test";
import assert from "node:assert/strict";
import { assertFmpAgreementTransition } from "./fmpAgreementTransitionPolicy.mjs";

const transition = (overrides = {}) => ({
  agreementId: "agreement-1", tenantId: "tenant-1", partnerId: "partner-1",
  fromState: "draft", toState: "under_review", version: 1, expectedVersion: 1,
  actorId: "actor-1", governanceDecisionId: null, counterpartySignatureRef: null,
  evidenceRef: null, reasonCode: null, ...overrides,
});

test("accepts an initial review transition as a non-applied immutable snapshot", () => {
  const result = assertFmpAgreementTransition(transition());
  assert.equal(result.applied, false);
  assert.equal(result.persistenceRequired, true);
  assert.equal(result.auditRequired, true);
  assert.equal(Object.isFrozen(result), true);
});

test("enforces the agreement lifecycle graph and terminal states", () => {
  assert.throws(() => assertFmpAgreementTransition(transition({ fromState: "draft", toState: "active" })), /TRANSITION_FORBIDDEN/);
  for (const state of ["fulfilled", "expired", "terminated"]) {
    assert.throws(() => assertFmpAgreementTransition(transition({ fromState: state, toState: "draft" })), /TRANSITION_FORBIDDEN/);
  }
  assert.equal(assertFmpAgreementTransition(transition({
    fromState: "active", toState: "fulfilled", governanceDecisionId: "decision-1", evidenceRef: "evidence-1",
  })).toState, "fulfilled");
});

test("requires optimistic version equality and safe positive versions", () => {
  assert.throws(() => assertFmpAgreementTransition(transition({ version: 2, expectedVersion: 1 })), /VERSION_CONFLICT/);
  assert.throws(() => assertFmpAgreementTransition(transition({ version: 0 })), /VERSION_INVALID/);
  assert.throws(() => assertFmpAgreementTransition(transition({ version: Number.MAX_SAFE_INTEGER + 1 })), /VERSION_INVALID/);
});

test("requires governance, counterparty signature and state evidence at the appropriate edges", () => {
  assert.throws(() => assertFmpAgreementTransition(transition({
    fromState: "under_review", toState: "approved",
  })), /GOVERNANCE_DECISION_REQUIRED/);
  assert.throws(() => assertFmpAgreementTransition(transition({
    fromState: "approved", toState: "signed", governanceDecisionId: "decision-1",
  })), /COUNTERPARTY_SIGNATURE_REQUIRED/);
  assert.throws(() => assertFmpAgreementTransition(transition({
    fromState: "signed", toState: "active", governanceDecisionId: "decision-1",
  })), /STATE_EVIDENCE_REQUIRED/);
});

test("requires explicit reasons to reopen or terminate agreements", () => {
  assert.throws(() => assertFmpAgreementTransition(transition({
    fromState: "under_review", toState: "draft",
  })), /REOPEN_REASON_REQUIRED/);
  assert.throws(() => assertFmpAgreementTransition(transition({
    fromState: "active", toState: "terminated",
  })), /TERMINAL_REASON_REQUIRED/);
});

test("rejects accessor-backed and hostile proxy inputs without invoking getters", () => {
  let getterCalls = 0;
  const accessor = transition();
  Object.defineProperty(accessor, "actorId", {
    enumerable: true, get() { getterCalls += 1; return "actor-1"; },
  });
  assert.throws(() => assertFmpAgreementTransition(accessor), /TRANSITION_INVALID/);
  assert.equal(getterCalls, 0);
  const hostile = new Proxy(transition(), {
    ownKeys() { throw new Error("hostile reflection trap"); },
  });
  assert.throws(() => assertFmpAgreementTransition(hostile), /TRANSITION_INVALID/);
});
