import test from "node:test";
import assert from "node:assert/strict";
import { transitionFmpAgreementLifecycle } from "./fmpAgreementLifecycleService.mjs";

const tenantId = "111111111111111111111111";
const actorId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const agreementId = "agreement-1";
const partnerId = "partner-1";
const tenantScope = Object.freeze({ tenantId, tenantSlug: "alpha" });

const input = (overrides = {}) => ({
  tenantScope,
  actorId,
  agreementId,
  expectedVersion: 1,
  toState: "under_review",
  governanceDecisionId: null,
  counterpartySignatureRef: null,
  evidenceRef: null,
  reasonCode: null,
  ...overrides,
});

function harness({
  state = "draft",
  version = 1,
  authorized = true,
  governanceValid = true,
  signatureValid = true,
  evidenceValid = true,
  activationEligible = true,
  compareAndSetFails = false,
  commitFailure = false,
  recordTenantId = tenantId,
} = {}) {
  const events = [];
  const auditRows = [];
  const agreement = {
    tenantId: recordTenantId,
    agreementId,
    partnerId,
    state,
    version,
  };
  let sessions = 0;
  const session = {
    async withTransaction(callback) {
      const snapshot = { ...agreement };
      const auditCount = auditRows.length;
      events.push("transaction:start");
      try {
        const result = await callback();
        if (commitFailure) throw new Error("transaction commit failed");
        events.push("transaction:commit");
        return result;
      } catch (error) {
        for (const key of Object.keys(agreement)) if (!(key in snapshot)) delete agreement[key];
        Object.assign(agreement, snapshot);
        auditRows.splice(auditCount);
        events.push("transaction:abort");
        throw error;
      }
    },
    async endSession() { events.push("session:end"); },
  };
  const deps = {
    connection: {
      async startSession() { sessions += 1; events.push("session:start"); return session; },
    },
    runWithTenant(scope, callback) {
      assert.equal(scope.tenantId, tenantId);
      events.push("tenant:scope");
      return callback();
    },
    AuditLog: {
      async create(rows, options) {
        assert.equal(options.session, session);
        assert.equal(rows[0].targetType, "FmpAgreement");
        assert.equal(rows[0].action, "finance.agreement.transition");
        auditRows.push(...rows);
        events.push("audit");
      },
    },
    NotificationOutbox: { async create() { events.push("notification-outbox"); } },
    FmpAgreement: {
      findOne(filter) {
        assert.deepEqual(filter, { tenantId, agreementId });
        events.push("agreement:load-query");
        return {
          maxTimeMS(ms) { assert.equal(ms, 10_000); return this; },
          async session(usedSession) {
            assert.equal(usedSession, session);
            events.push("agreement:load");
            return recordTenantId === null ? null : agreement;
          },
        };
      },
      async findOneAndUpdate(filter, update, options) {
        assert.equal(options.session, session);
        assert.equal(options.new, true);
        assert.equal(options.runValidators, true);
        assert.equal(options.maxTimeMS, 10_000);
        assert.equal(filter.tenantId, tenantId);
        assert.equal(filter.agreementId, agreementId);
        assert.equal(filter.partnerId, partnerId);
        assert.equal(filter.state, state);
        assert.equal(filter.version, version);
        events.push("agreement:cas-attempt");
        if (compareAndSetFails) return null;
        Object.assign(agreement, update.$set);
        agreement.version += update.$inc.version;
        events.push("agreement:cas");
        return { ...agreement };
      },
    },
    async authorizeAgreementTransition(context) {
      assert.equal(context.session, session);
      assert.equal(context.tenantId, tenantId);
      assert.equal(context.actorId, actorId);
      assert.equal(context.agreementId, agreementId);
      events.push("authorize");
      return authorized;
    },
    async verifyGovernanceDecision(context) {
      assert.equal(context.session, session);
      events.push("governance");
      return governanceValid;
    },
    async verifyCounterpartySignature(context) {
      assert.equal(context.session, session);
      events.push("signature");
      return signatureValid;
    },
    async verifyEvidenceReference(context) {
      assert.equal(context.session, session);
      events.push("evidence");
      return evidenceValid;
    },
    async assertAgreementActivationEligible(context) {
      assert.equal(context.session, session);
      events.push("activation-gate");
      return activationEligible;
    },
  };
  return { deps, events, agreement, auditRows, get sessions() { return sessions; } };
}

test("applies an initial review transition with tenant-scoped CAS and audit in one transaction", async () => {
  const h = harness();
  const result = await transitionFmpAgreementLifecycle(input(), h.deps);
  assert.deepEqual(result, {
    agreementId, partnerId, state: "under_review", version: 2,
    applied: true, externalSigningPerformed: false, paymentInitiated: false,
  });
  assert.equal(h.agreement.state, "under_review");
  assert.equal(h.agreement.version, 2);
  assert.equal(h.auditRows.length, 1);
  assert.equal(h.auditRows[0].metadata.expectedVersion, 1);
  assert.equal(h.auditRows[0].metadata.requestedState, "under_review");
  assert.ok(h.events.indexOf("agreement:cas") < h.events.indexOf("audit"));
  assert.ok(h.events.includes("transaction:commit"));
  assert.equal(h.events.at(-1), "session:end");
});

test("requires a verified governance decision before approval", async () => {
  const h = harness({ state: "under_review", governanceValid: false });
  await assert.rejects(
    () => transitionFmpAgreementLifecycle(input({ toState: "approved", governanceDecisionId: "decision-1" }), h.deps),
    /FMP_AGREEMENT_GOVERNANCE_DECISION_UNVERIFIED/,
  );
  assert.equal(h.agreement.state, "under_review");
  assert.equal(h.auditRows.length, 0);
  assert.ok(h.events.includes("governance"));
});

test("requires verified counterparty signature evidence before signing", async () => {
  const h = harness({ state: "approved", signatureValid: false });
  await assert.rejects(
    () => transitionFmpAgreementLifecycle(input({
      toState: "signed",
      governanceDecisionId: "decision-1",
      counterpartySignatureRef: "signature-1",
    }), h.deps),
    /FMP_AGREEMENT_COUNTERPARTY_SIGNATURE_UNVERIFIED/,
  );
  assert.equal(h.agreement.state, "approved");
  assert.equal(h.auditRows.length, 0);
  assert.ok(h.events.includes("governance"));
  assert.ok(h.events.includes("signature"));
});

test("requires evidence and activation eligibility before moving an agreement to active", async () => {
  const h = harness({ state: "signed", activationEligible: false });
  await assert.rejects(
    () => transitionFmpAgreementLifecycle(input({
      toState: "active",
      governanceDecisionId: "decision-1",
      evidenceRef: "evidence-1",
    }), h.deps),
    /FMP_AGREEMENT_ACTIVATION_GATE_BLOCKED/,
  );
  assert.equal(h.agreement.state, "signed");
  assert.equal(h.auditRows.length, 0);
  assert.ok(h.events.includes("evidence"));
  assert.ok(h.events.includes("activation-gate"));
});

test("rejects unauthorized actors before loading or mutating the agreement", async () => {
  const h = harness({ authorized: false });
  await assert.rejects(() => transitionFmpAgreementLifecycle(input(), h.deps), /FMP_AGREEMENT_NOT_AUTHORIZED/);
  assert.equal(h.agreement.state, "draft");
  assert.equal(h.auditRows.length, 0);
  assert.ok(!h.events.includes("agreement:load"));
});

test("rejects a record returned outside the requested tenant scope", async () => {
  const otherTenant = "222222222222222222222222";
  const h = harness({ recordTenantId: otherTenant });
  await assert.rejects(() => transitionFmpAgreementLifecycle(input(), h.deps), /FMP_AGREEMENT_SCOPE_MISMATCH/);
  assert.equal(h.agreement.state, "draft");
  assert.equal(h.auditRows.length, 0);
  assert.ok(!h.events.includes("agreement:cas"));
});

test("rejects a missing agreement without creating an audit event", async () => {
  const h = harness({ recordTenantId: null });
  await assert.rejects(() => transitionFmpAgreementLifecycle(input(), h.deps), /FMP_AGREEMENT_NOT_FOUND/);
  assert.equal(h.auditRows.length, 0);
});

test("rejects optimistic compare-and-set conflicts without an audit success", async () => {
  const h = harness({ compareAndSetFails: true });
  await assert.rejects(() => transitionFmpAgreementLifecycle(input(), h.deps), /FMP_AGREEMENT_VERSION_CONFLICT/);
  assert.equal(h.agreement.state, "draft");
  assert.equal(h.agreement.version, 1);
  assert.equal(h.auditRows.length, 0);
});

test("rolls back the agreement state and audit record when transaction commit fails", async () => {
  const h = harness({ commitFailure: true });
  await assert.rejects(() => transitionFmpAgreementLifecycle(input(), h.deps), /transaction commit failed/);
  assert.equal(h.agreement.state, "draft");
  assert.equal(h.agreement.version, 1);
  assert.equal(h.auditRows.length, 0);
  assert.ok(h.events.includes("agreement:cas"));
  assert.ok(h.events.includes("audit"));
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("transaction:commit"));
  assert.equal(h.events.at(-1), "session:end");
});

test("rejects accessor-backed input without invoking getters or opening a session", async () => {
  const h = harness();
  let getterCalls = 0;
  const bad = input();
  Object.defineProperty(bad, "toState", {
    enumerable: true,
    get() { getterCalls += 1; return "under_review"; },
  });
  await assert.rejects(() => transitionFmpAgreementLifecycle(bad, h.deps), /FMP_AGREEMENT_LIFECYCLE_INPUT_INVALID/);
  assert.equal(getterCalls, 0);
  assert.equal(h.sessions, 0);
});


test("bounds all injected agreement authorization and evidence verifiers with cancellation", async () => {
  const cases = [
    { name: "authorization", overrides: {}, dependency: "authorizeAgreementTransition" },
    { name: "governance", overrides: { state: "under_review" }, request: { toState: "approved", governanceDecisionId: "decision-1" }, dependency: "verifyGovernanceDecision" },
    { name: "counterparty signature", overrides: { state: "approved" }, request: { toState: "signed", governanceDecisionId: "decision-1", counterpartySignatureRef: "signature-1" }, dependency: "verifyCounterpartySignature" },
    { name: "evidence reference", overrides: { state: "signed" }, request: { toState: "active", governanceDecisionId: "decision-1", evidenceRef: "evidence-1" }, dependency: "verifyEvidenceReference" },
    { name: "activation eligibility", overrides: { state: "signed" }, request: { toState: "active", governanceDecisionId: "decision-1", evidenceRef: "evidence-1" }, dependency: "assertAgreementActivationEligible" },
  ];
  for (const item of cases) {
    const h = harness(item.overrides);
    h.deps.verifierTimeoutMs = 5;
    let signal;
    h.deps[item.dependency] = async context => {
      signal = context.signal;
      return new Promise((resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      });
    };
    await assert.rejects(
      () => transitionFmpAgreementLifecycle(input(item.request), h.deps),
      /FMP_AGREEMENT_VERIFIER_TIMEOUT/,
      item.name,
    );
    assert.equal(signal.aborted, true, item.name);
    assert.ok(h.events.includes("transaction:abort"), item.name);
    assert.ok(!h.events.includes("agreement:cas"), item.name);
    assert.equal(h.auditRows.length, 0, item.name);
    assert.equal(h.events.at(-1), "session:end", item.name);
  }
});

test("rejects a pre-aborted agreement transition before opening a database session", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller already disconnected");
  controller.abort(abortError);
  await assert.rejects(
    () => transitionFmpAgreementLifecycle(input({ signal: controller.signal }), h.deps),
    error => error === abortError,
  );
  assert.equal(h.sessions, 0);
  assert.deepEqual(h.events, []);
});

test("rejects a malformed caller AbortSignal before opening a database session", async () => {
  const h = harness();
  await assert.rejects(
    () => transitionFmpAgreementLifecycle(input({ signal: { aborted: false } }), h.deps),
    /FMP_AGREEMENT_LIFECYCLE_ARGUMENTS_INVALID/,
  );
  assert.equal(h.sessions, 0);
  assert.deepEqual(h.events, []);
});

test("caller cancellation aborts the verifier and stops before agreement loading", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected during agreement authorization");
  let markStarted;
  const started = new Promise(resolve => { markStarted = resolve; });
  h.deps.authorizeAgreementTransition = ({ signal }) => {
    markStarted();
    return new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
  };
  const pending = transitionFmpAgreementLifecycle(input({ signal: controller.signal }), h.deps);
  await started;
  controller.abort(abortError);
  await assert.rejects(pending, error => error === abortError);
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("agreement:load"));
  assert.ok(!h.events.includes("agreement:cas"));
  assert.equal(h.auditRows.length, 0);
  assert.equal(h.events.at(-1), "session:end");
});

test("caller cancellation after the agreement lookup stops before compare-and-set", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected after agreement lookup");
  h.deps.FmpAgreement.findOne = () => ({
    maxTimeMS(ms) { assert.equal(ms, 10_000); return this; },
    async session(usedSession) {
      assert.ok(usedSession);
      controller.abort(abortError);
      return h.agreement;
    },
  });
  await assert.rejects(
    () => transitionFmpAgreementLifecycle(input({ signal: controller.signal }), h.deps),
    error => error === abortError,
  );
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("agreement:cas"));
  assert.equal(h.auditRows.length, 0);
  assert.equal(h.agreement.state, "draft");
  assert.equal(h.events.at(-1), "session:end");
});

test("caller cancellation during compare-and-set rolls back agreement and skips audit", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected during agreement compare-and-set");
  const original = h.deps.FmpAgreement.findOneAndUpdate;
  h.deps.FmpAgreement.findOneAndUpdate = async (...args) => {
    const updated = await original(...args);
    controller.abort(abortError);
    return updated;
  };
  await assert.rejects(
    () => transitionFmpAgreementLifecycle(input({ signal: controller.signal }), h.deps),
    error => error === abortError,
  );
  assert.ok(h.events.includes("agreement:cas"));
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.agreement.state, "draft");
  assert.equal(h.agreement.version, 1);
  assert.equal(h.auditRows.length, 0);
  assert.equal(h.events.at(-1), "session:end");
});

test("rejects invalid verifier deadlines before opening a session", async () => {
  for (const verifierTimeoutMs of [0, -1, 30_001, 1.5, "1000"]) {
    const h = harness();
    h.deps.verifierTimeoutMs = verifierTimeoutMs;
    await assert.rejects(
      () => transitionFmpAgreementLifecycle(input(), h.deps),
      /FMP_AGREEMENT_LIFECYCLE_ARGUMENTS_INVALID/,
    );
    assert.equal(h.sessions, 0);
  }
});
