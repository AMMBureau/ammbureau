import test from "node:test";
import assert from "node:assert/strict";
import { recordFmpContributionReconciliation } from "./fmpContributionReconciliationRecordingService.mjs";

// Executed by the tenant-query-safety workflow alongside tenant/model contracts.

const tenantId = "111111111111111111111111";
const intakeActor = "aaaaaaaaaaaaaaaaaaaaaaaa";
const reviewer = "bbbbbbbbbbbbbbbbbbbbbbbb";
const digest = "a".repeat(64);
const input = (overrides = {}) => ({
  tenantScope: { tenantId, tenantSlug: "alpha" },
  actorId: reviewer,
  contributionId: "contribution-1",
  evidenceRef: "statement-1",
  evidenceVersion: 4,
  evidenceSha256: digest,
  idempotencyKey: "acc-reconcile-key-0001",
  ...overrides,
});

function harness() {
  const decisions = [];
  const audits = [];
  const events = [];
  const session = {
    async withTransaction(callback) {
      const beforeDecisions = decisions.length;
      const beforeAudits = audits.length;
      events.push("transaction:start");
      try {
        const result = await callback();
        events.push("transaction:commit");
        return result;
      } catch (error) {
        decisions.splice(beforeDecisions);
        audits.splice(beforeAudits);
        events.push("transaction:abort");
        throw error;
      }
    },
    async endSession() { events.push("session:end"); },
  };
  const contribution = {
    tenantId, contributionId: "contribution-1", status: "received_unreconciled",
    amountMinor: 125000, currency: "EUR", sourceReference: "provider-ref-1",
    evidenceRefs: ["statement-1"], createdBy: intakeActor,
  };
  function query(resolve) {
    return {
      select(projection) { assert.ok(projection.tenantId); events.push("projection"); return this; },
      maxTimeMS(ms) { assert.equal(ms, 10_000); return this; },
      session(used) { assert.equal(used, session); events.push("query"); return this; },
      async lean() { events.push("lean"); return resolve(); },
    };
  }
  function FmpContributionRecord() {}
  FmpContributionRecord.findOne = filter => query(() => filter.tenantId === tenantId &&
    filter.contributionId === contribution.contributionId && filter.status === contribution.status ? contribution : null);
  function FmpContributionReconciliationDecision(value) {
    Object.assign(this, value);
    this.save = async ({ session: used }) => {
      assert.equal(used, session);
      decisions.push({ ...value });
      events.push("decision:save");
    };
  }
  FmpContributionReconciliationDecision.findOne = filter => query(() => decisions.find(record =>
    record.tenantId === filter.tenantId &&
    filter.$or.some(condition => Object.entries(condition).every(([key, value]) => record[key] === value))) ?? null);
  const dependencies = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant(scope, callback) { assert.equal(scope.tenantId, tenantId); return callback(); },
    AuditLog: { async create(rows, { session: used }) { assert.equal(used, session); audits.push(...rows); events.push("audit"); } },
    NotificationOutbox: { async create() {} },
    FmpContributionRecord,
    FmpContributionReconciliationDecision,
    async verifyStatementEvidence(args) {
      assert.equal(args.tenantId, tenantId);
      assert.equal(args.evidenceRef, "statement-1");
      assert.equal(args.version, 4);
      assert.equal(args.sha256, digest);
      assert.equal(args.session, session);
      assert.ok(args.signal instanceof AbortSignal);
      events.push("evidence:verify");
      return {
        tenantId, evidenceRef: "statement-1", version: 4, sha256: digest,
        verificationStatus: "verified", currency: "EUR", amountMinor: 125000,
        sourceReference: "provider-ref-1",
      };
    },
  };
  return { dependencies, decisions, audits, events, contribution };
}

test("records an append-only tenant-scoped reconciliation decision with exact verified evidence and audit", async () => {
  const h = harness();
  const result = await recordFmpContributionReconciliation(input(), h.dependencies);
  assert.equal(result.persisted, true);
  assert.equal(result.duplicate, false);
  assert.equal(result.evidenceVerified, true);
  assert.equal(result.reconciliationVerified, true);
  assert.equal(result.liveFundsAcceptanceEnabled, false);
  assert.equal(result.receiptIssued, false);
  assert.equal(result.entitlementCreated, false);
  assert.equal(result.ledgerPostingCreated, false);
  assert.equal(result.payoutInstructionCreated, false);
  assert.equal(h.decisions.length, 1);
  assert.equal(h.decisions[0].tenantId, tenantId);
  assert.equal(h.decisions[0].evidenceVersion, 4);
  assert.equal(h.decisions[0].evidenceSha256, digest);
  assert.equal(h.audits.length, 1);
  assert.ok(h.events.indexOf("evidence:verify") < h.events.indexOf("decision:save"));
  assert.deepEqual(h.events.slice(-3), ["audit", "transaction:commit", "session:end"]);
  assert.equal(h.contribution.status, "received_unreconciled");
});

test("replays identical reconciliation request without creating a second decision", async () => {
  const h = harness();
  const first = await recordFmpContributionReconciliation(input(), h.dependencies);
  const second = await recordFmpContributionReconciliation(input(), h.dependencies);
  assert.equal(first.decisionHash, second.decisionHash);
  assert.equal(second.duplicate, true);
  assert.equal(h.decisions.length, 1);
  assert.equal(h.audits.length, 2);
});

test("rejects changed evidence, digest or contribution under an existing idempotency key", async () => {
  const h = harness();
  await recordFmpContributionReconciliation(input(), h.dependencies);
  await assert.rejects(() => recordFmpContributionReconciliation(input({ evidenceSha256: "b".repeat(64) }), h.dependencies), /FMP_ACC_RECONCILIATION_IDEMPOTENCY_CONFLICT/);
  await assert.rejects(() => recordFmpContributionReconciliation(input({ contributionId: "contribution-2" }), h.dependencies), /FMP_ACC_RECONCILIATION_IDEMPOTENCY_CONFLICT/);
  assert.equal(h.decisions.length, 1);
});

test("fails closed on evidence version, digest, tenant, status and source mismatches", async () => {
  const h = harness();
  h.dependencies.verifyStatementEvidence = async () => ({
    tenantId, evidenceRef: "statement-1", version: 3, sha256: digest,
    verificationStatus: "verified", currency: "EUR", amountMinor: 125000,
    sourceReference: "provider-ref-1",
  });
  await assert.rejects(() => recordFmpContributionReconciliation(input(), h.dependencies), /FMP_ACC_EVIDENCE_VERSION_OR_INTEGRITY_MISMATCH/);
  h.dependencies.verifyStatementEvidence = async () => ({
    tenantId, evidenceRef: "statement-1", version: 4, sha256: digest,
    verificationStatus: "pending", currency: "EUR", amountMinor: 125000,
    sourceReference: "provider-ref-1",
  });
  await assert.rejects(() => recordFmpContributionReconciliation(input(), h.dependencies), /FMP_ACC_EVIDENCE_VERSION_OR_INTEGRITY_MISMATCH/);
  h.dependencies.verifyStatementEvidence = async () => ({
    tenantId, evidenceRef: "statement-1", version: 4, sha256: digest,
    verificationStatus: "verified", currency: "EUR", amountMinor: 125000,
    sourceReference: "different-source",
  });
  await assert.rejects(() => recordFmpContributionReconciliation(input(), h.dependencies), /FMP_ACC_SOURCE_REFERENCE_MISMATCH/);
  h.dependencies.verifyStatementEvidence = async () => ({
    tenantId, evidenceRef: "statement-1", version: 4, sha256: digest,
    verificationStatus: "verified", currency: "USD", amountMinor: 125000,
    sourceReference: "provider-ref-1",
  });
  await assert.rejects(() => recordFmpContributionReconciliation(input(), h.dependencies), /FMP_ACC_CURRENCY_MISMATCH/);
  assert.equal(h.decisions.length, 0);
});

test("requires independent intake and reconciliation actors and evidence linked to the intake", async () => {
  const h = harness();
  await assert.rejects(() => recordFmpContributionReconciliation(input({ actorId: intakeActor }), h.dependencies), /FMP_ACC_INDEPENDENT_RECONCILER_REQUIRED/);
  h.contribution.evidenceRefs = ["other-evidence"];
  await assert.rejects(() => recordFmpContributionReconciliation(input(), h.dependencies), /FMP_ACC_STATEMENT_EVIDENCE_NOT_LINKED_TO_INTAKE/);
  assert.equal(h.decisions.length, 0);
});

test("fails closed when audit persistence fails", async () => {
  const h = harness();
  h.dependencies.AuditLog.create = async () => { throw new Error("audit unavailable"); };
  await assert.rejects(() => recordFmpContributionReconciliation(input(), h.dependencies), /audit unavailable/);
  assert.equal(h.decisions.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("rejects malformed or accessor-backed requests before opening a session", async () => {
  const h = harness();
  await assert.rejects(() => recordFmpContributionReconciliation(input({ evidenceVersion: 0 }), h.dependencies), /FMP_ACC_RECONCILIATION_RECORD_ARGUMENTS_INVALID/);
  await assert.rejects(() => recordFmpContributionReconciliation({ ...input(), extra: true }, h.dependencies), /FMP_ACC_RECONCILIATION_RECORD_INPUT_INVALID/);
  await assert.rejects(() => recordFmpContributionReconciliation(input({ signal: { aborted: false } }), h.dependencies), /FMP_ACC_RECONCILIATION_RECORD_ARGUMENTS_INVALID/);
  let calls = 0;
  const accessor = input();
  Object.defineProperty(accessor, "evidenceRef", { enumerable: true, get() { calls += 1; return "statement-1"; } });
  await assert.rejects(() => recordFmpContributionReconciliation(accessor, h.dependencies), /FMP_ACC_RECONCILIATION_RECORD_INPUT_INVALID/);
  assert.equal(calls, 0);
  assert.equal(h.events.length, 0);
});


test("bounds statement-evidence verification, aborts the adapter and rolls back on timeout", async () => {
  const h = harness();
  h.dependencies.evidenceVerifierTimeoutMs = 5;
  let aborted = false;
  h.dependencies.verifyStatementEvidence = ({ signal }) => new Promise((resolve, reject) => {
    signal.addEventListener("abort", () => {
      aborted = true;
      reject(signal.reason);
    }, { once: true });
  });
  await assert.rejects(
    () => recordFmpContributionReconciliation(input(), h.dependencies),
    /FMP_ACC_EVIDENCE_VERIFIER_TIMEOUT/,
  );
  assert.equal(aborted, true);
  assert.equal(h.decisions.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("cancels statement-evidence verification when the caller aborts and prevents decision persistence", async () => {
  const h = harness();
  const controller = new AbortController();
  let signalAborted = false;
  let markStarted;
  const verifierStarted = new Promise(resolve => { markStarted = resolve; });
  h.dependencies.verifyStatementEvidence = ({ signal }) => {
    markStarted();
    return new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => {
        signalAborted = true;
        reject(signal.reason);
      }, { once: true });
    });
  };
  const pending = recordFmpContributionReconciliation(input({ signal: controller.signal }), h.dependencies);
  await verifierStarted;
  controller.abort(new Error("caller disconnected"));
  await assert.rejects(pending, /caller disconnected/);
  assert.equal(signalAborted, true);
  assert.equal(h.decisions.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("caller cancellation after the idempotency lookup stops before contribution lookup", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected after decision lookup");
  const abortingQuery = {
    select() { return this; },
    maxTimeMS() { return this; },
    session() { return this; },
    async lean() { controller.abort(abortError); return null; },
  };
  h.dependencies.FmpContributionReconciliationDecision.findOne = () => abortingQuery;
  await assert.rejects(
    () => recordFmpContributionReconciliation(input({ signal: controller.signal }), h.dependencies),
    error => error === abortError,
  );
  assert.equal(h.events.includes("evidence:verify"), false);
  assert.equal(h.decisions.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("caller cancellation after contribution lookup stops before evidence verification", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected after contribution lookup");
  const abortingQuery = {
    select() { return this; },
    maxTimeMS() { return this; },
    session() { return this; },
    async lean() { controller.abort(abortError); return h.contribution; },
  };
  h.dependencies.FmpContributionRecord.findOne = () => abortingQuery;
  await assert.rejects(
    () => recordFmpContributionReconciliation(input({ signal: controller.signal }), h.dependencies),
    error => error === abortError,
  );
  assert.equal(h.events.includes("evidence:verify"), false);
  assert.equal(h.decisions.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("caller cancellation during the decision save aborts the domain and audit transaction", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected during decision save");
  const OriginalDecision = h.dependencies.FmpContributionReconciliationDecision;
  function AbortDuringSaveDecision(value) {
    const document = new OriginalDecision(value);
    const save = document.save;
    document.save = async options => {
      await save(options);
      controller.abort(abortError);
    };
    return document;
  }
  AbortDuringSaveDecision.findOne = OriginalDecision.findOne;
  h.dependencies.FmpContributionReconciliationDecision = AbortDuringSaveDecision;
  await assert.rejects(
    () => recordFmpContributionReconciliation(input({ signal: controller.signal }), h.dependencies),
    error => error === abortError,
  );
  assert.equal(h.decisions.length, 0, "transaction rollback removes the decision written before cancellation");
  assert.equal(h.audits.length, 0, "audit is not appended after caller cancellation");
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("caller cancellation during audit persistence aborts the complete transaction", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected during audit");
  h.dependencies.AuditLog.create = async (rows) => {
    h.audits.push(...rows);
    controller.abort(abortError);
  };
  await assert.rejects(
    () => recordFmpContributionReconciliation(input({ signal: controller.signal }), h.dependencies),
    error => error === abortError,
  );
  assert.equal(h.decisions.length, 0, "decision write rolls back with audit cancellation");
  assert.equal(h.audits.length, 0, "audit write rolls back when cancellation is observed");
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("rejects invalid evidence-verifier deadlines before opening a transaction", async () => {
  for (const timeout of [0, -1, 30_001, 1.5, NaN]) {
    const h = harness();
    h.dependencies.evidenceVerifierTimeoutMs = timeout;
    await assert.rejects(
      () => recordFmpContributionReconciliation(input(), h.dependencies),
      /FMP_ACC_RECONCILIATION_RECORD_ARGUMENTS_INVALID/,
    );
    assert.equal(h.events.length, 0);
  }
});
