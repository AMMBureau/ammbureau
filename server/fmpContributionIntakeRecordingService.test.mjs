import test from "node:test";
import assert from "node:assert/strict";
import { recordFmpContributionIntake } from "./fmpContributionIntakeRecordingService.mjs";

const tenantId = "111111111111111111111111";
const actorId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const base = (overrides = {}) => ({
  tenantScope: { tenantId, tenantSlug: "alpha" },
  actorId,
  contributionId: "contribution-1",
  partnerId: "partner-1",
  agreementId: "agreement-1",
  packageId: "grant-package",
  packageVersion: 3,
  contributionType: "grant",
  currency: "EUR",
  amountMinor: 125000,
  status: "received_unreconciled",
  sourceReference: "provider-ref-1",
  receivedAt: "2027-01-01T12:00:00.000Z",
  evidenceRefs: ["bank-statement-1", "approval-record-1"],
  restrictionCode: "education",
  idempotencyKey: "acc-contribution-key-0001",
  ...overrides,
});

function harness() {
  const records = [];
  const audits = [];
  const events = [];
  const session = {
    async withTransaction(callback) {
      const beforeRecords = records.length;
      const beforeAudits = audits.length;
      events.push("transaction:start");
      try {
        const result = await callback();
        events.push("transaction:commit");
        return result;
      } catch (error) {
        records.splice(beforeRecords);
        audits.splice(beforeAudits);
        events.push("transaction:abort");
        throw error;
      }
    },
    async endSession() { events.push("session:end"); },
  };
  function FmpContributionRecord(value) {
    Object.assign(this, value);
    this.save = async ({ session: used }) => {
      assert.equal(used, session);
      records.push({ ...value });
      events.push("record:save");
    };
  }
  FmpContributionRecord.findOne = filter => ({
    select(projection) {
      assert.deepEqual(projection, { tenantId: 1, idempotencyKey: 1, contributionId: 1, payloadHash: 1 });
      events.push("record:projection");
      return this;
    },
    maxTimeMS(ms) { assert.equal(ms, 10_000); events.push("record:deadline"); return this; },
    session(used) {
      assert.equal(used, session);
      return this;
    },
    async lean() {
      events.push("record:lookup:lean");
      const found = records.find(record => record.tenantId === filter.tenantId &&
        (filter.$or.some(condition => Object.entries(condition).every(([key, value]) => record[key] === value)))) ?? null;
      return found ? {
        tenantId: found.tenantId,
        idempotencyKey: found.idempotencyKey,
        contributionId: found.contributionId,
        payloadHash: found.payloadHash,
      } : null;
    },
  });
  const dependencies = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant(scope, callback) { assert.equal(scope.tenantId, tenantId); return callback(); },
    AuditLog: { async create(rows, { session: used }) { assert.equal(used, session); audits.push(...rows); events.push("audit"); } },
    NotificationOutbox: { async create() {} },
    FmpContributionRecord,
  };
  return { dependencies, records, audits, events };
}

test("persists immutable tenant-scoped intake and transactional audit without enabling financial side effects", async () => {
  const h = harness();
  const result = await recordFmpContributionIntake(base(), h.dependencies);
  assert.equal(result.persisted, true);
  assert.equal(result.duplicate, false);
  assert.equal(result.liveFundsAcceptanceEnabled, false);
  assert.equal(result.receiptIssued, false);
  assert.equal(result.entitlementCreated, false);
  assert.equal(result.ledgerPostingCreated, false);
  assert.equal(result.payoutInstructionCreated, false);
  assert.equal(h.records.length, 1);
  assert.deepEqual(h.events.filter(event => ["record:projection", "record:deadline", "record:lookup:lean"].includes(event)), ["record:projection", "record:deadline", "record:lookup:lean"]);
  assert.equal(h.records[0].tenantId, tenantId);
  assert.equal(h.records[0].evidenceVerified, false);
  assert.equal(h.audits.length, 1);
  assert.deepEqual(h.events.slice(-3), ["audit", "transaction:commit", "session:end"]);
});

test("replays identical tenant/idempotency input without creating a second record", async () => {
  const h = harness();
  const first = await recordFmpContributionIntake(base(), h.dependencies);
  const second = await recordFmpContributionIntake(base(), h.dependencies);
  assert.equal(first.payloadHash, second.payloadHash);
  assert.equal(second.duplicate, true);
  assert.equal(h.records.length, 1);
  assert.equal(h.events.filter(event => event === "record:lookup:lean").length, 2);
  assert.equal(h.audits.length, 2);
});

test("rejects idempotency-key reuse with changed payload or a different contribution identity", async () => {
  const h = harness();
  await recordFmpContributionIntake(base(), h.dependencies);
  await assert.rejects(() => recordFmpContributionIntake(base({ amountMinor: 125001 }), h.dependencies), /FMP_ACC_IDEMPOTENCY_CONFLICT/);
  await assert.rejects(() => recordFmpContributionIntake(base({ contributionId: "contribution-2" }), h.dependencies), /FMP_ACC_IDEMPOTENCY_CONFLICT/);
  assert.equal(h.records.length, 1);
});

test("fails closed when audit or transaction commit fails", async () => {
  const h = harness();
  h.dependencies.AuditLog.create = async () => { throw new Error("audit unavailable"); };
  await assert.rejects(() => recordFmpContributionIntake(base(), h.dependencies), /audit unavailable/);
  assert.equal(h.records.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("rejects non-intake states, invalid actors and malformed records before opening a session", async () => {
  const h = harness();
  await assert.rejects(() => recordFmpContributionIntake(base({ status: "reconciled" }), h.dependencies), /FMP_ACC_RECORD_ARGUMENTS_INVALID/);
  await assert.rejects(() => recordFmpContributionIntake(base({ actorId: "invalid" }), h.dependencies), /FMP_ACC_RECORD_ARGUMENTS_INVALID/);
  await assert.rejects(() => recordFmpContributionIntake({ ...base(), extra: true }, h.dependencies), /FMP_ACC_RECORD_INPUT_INVALID/);
  assert.equal(h.events.length, 0);
});

test("caller cancellation while the bounded replay lookup is in flight stops before intake persistence", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected during intake replay lookup");
  const originalFindOne = h.dependencies.FmpContributionRecord.findOne;
  h.dependencies.FmpContributionRecord.findOne = filter => {
    const query = originalFindOne(filter);
    const originalLean = query.lean;
    query.lean = async () => {
      controller.abort(abortError);
      return originalLean.call(query);
    };
    return query;
  };
  await assert.rejects(
    () => recordFmpContributionIntake(base({ signal: controller.signal }), h.dependencies),
    error => error === abortError,
  );
  assert.equal(h.records.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("record:save"));
  assert.equal(h.events.at(-1), "session:end");
});

test("caller cancellation after replay lookup but before persistence stops intake creation", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected after intake replay lookup");
  const originalFindOne = h.dependencies.FmpContributionRecord.findOne;
  h.dependencies.FmpContributionRecord.findOne = filter => {
    const query = originalFindOne(filter);
    const originalLean = query.lean;
    query.lean = async () => {
      const result = await originalLean.call(query);
      controller.abort(abortError);
      return result;
    };
    return query;
  };
  await assert.rejects(
    () => recordFmpContributionIntake(base({ signal: controller.signal }), h.dependencies),
    error => error === abortError,
  );
  assert.equal(h.records.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("record:save"));
  assert.equal(h.events.at(-1), "session:end");
});

test("caller cancellation during intake save rolls back the record before audit", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected during intake save");
  const OriginalRecord = h.dependencies.FmpContributionRecord;
  function AbortDuringSaveRecord(value) {
    const document = new OriginalRecord(value);
    const save = document.save;
    document.save = async options => {
      await save(options);
      controller.abort(abortError);
    };
    return document;
  }
  AbortDuringSaveRecord.findOne = OriginalRecord.findOne;
  h.dependencies.FmpContributionRecord = AbortDuringSaveRecord;
  await assert.rejects(
    () => recordFmpContributionIntake(base({ signal: controller.signal }), h.dependencies),
    error => error === abortError,
  );
  assert.equal(h.records.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("rejects a pre-aborted intake caller before opening a database session", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("already disconnected");
  controller.abort(abortError);
  await assert.rejects(
    () => recordFmpContributionIntake(base({ signal: controller.signal }), h.dependencies),
    error => error === abortError,
  );
  assert.deepEqual(h.events, []);
});

test("rejects non-AbortSignal intake cancellation values before opening a session", async () => {
  const h = harness();
  await assert.rejects(
    () => recordFmpContributionIntake(base({ signal: { aborted: false } }), h.dependencies),
    /FMP_ACC_RECORD_ARGUMENTS_INVALID/,
  );
  assert.deepEqual(h.events, []);
});

test("requires explicit grant restrictions and received evidence before database session", async () => {
  const h = harness();
  await assert.rejects(() => recordFmpContributionIntake(base({ restrictionCode: null }), h.dependencies), /FMP_ACC_GRANT_RESTRICTION_REQUIRED/);
  await assert.rejects(() => recordFmpContributionIntake(base({ evidenceRefs: null }), h.dependencies), /FMP_ACC_RECEIPT_EVIDENCE_REQUIRED/);
  assert.equal(h.events.length, 0);
});

test("fails closed when the replay query cannot enforce a narrow lean projection", async () => {
  const h = harness();
  h.dependencies.FmpContributionRecord.findOne = () => ({
    maxTimeMS() { return this; },
    session() { return this; },
  });
  await assert.rejects(() => recordFmpContributionIntake(base(), h.dependencies), /FMP_ACC_RECORD_QUERY_INVALID/);
  assert.equal(h.records.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
});
