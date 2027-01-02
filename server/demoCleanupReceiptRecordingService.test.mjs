import test from "node:test";
import assert from "node:assert/strict";
import { recordDemoCleanupReceipt } from "./demoCleanupReceiptRecordingService.mjs";

const tenantId = "64b000000000000000000001";
const actorId = "64b000000000000000000002";
const plannedTargets = [
  { model: "Member", recordId: "member-1", action: "delete-demo-owned" },
  { model: "AuditLog", recordId: "audit-1", action: "retain-governance" },
];
const outcomes = [
  { model: "Member", recordId: "member-1", action: "delete-demo-owned", status: "deleted", evidenceRef: "object-proof-1" },
  { model: "AuditLog", recordId: "audit-1", action: "retain-governance", status: "retained", reasonCode: "governance-retention" },
];
const input = (overrides = {}) => ({
  tenantScope: { tenantId, tenantSlug: "ammb-test" },
  actorId,
  batchId: "batch-1",
  idempotencyKey: "cleanup-tenant-a-batch-1",
  completedAt: "2026-12-30T20:00:00.000Z",
  plannedTargets,
  outcomes,
  ...overrides,
});

function harness({ commitFailure = false } = {}) {
  const receipts = [];
  const audits = [];
  const events = [];
  const queryBounds = [];
  let activeSession;
  class DemoCleanupReceipt {
    constructor(value) { Object.assign(this, value); }
    async save({ session }) {
      assert.equal(session, activeSession);
      receipts.push(this);
      events.push("receipt");
    }
    static findOne(filter) {
      return {
        select(projection) {
          assert.deepEqual(projection, { tenantId: 1, idempotencyKey: 1, receiptHash: 1 });
          events.push("receipt:projection");
          return this;
        },
        maxTimeMS(value) {
          queryBounds.push(value);
          return this;
        },
        lean() {
          events.push("receipt:lean");
          return {
            session: async session => {
              assert.equal(session, activeSession);
              const found = receipts.find(item => item.tenantId === filter.tenantId &&
                item.idempotencyKey === filter.idempotencyKey);
              return found ? { tenantId: found.tenantId, idempotencyKey: found.idempotencyKey, receiptHash: found.receiptHash } : null;
            },
          };
        },
      };
    }
  }
  const dependencies = {
    connection: {
      async startSession() {
        events.push("session:start");
        activeSession = {
          async withTransaction(callback) {
            const receiptCount = receipts.length;
            const auditCount = audits.length;
            events.push("transaction:start");
            try {
              const result = await callback();
              if (commitFailure) throw new Error("transaction commit failed");
              events.push("transaction:commit");
              return result;
            } catch (error) {
              receipts.splice(receiptCount);
              audits.splice(auditCount);
              events.push("transaction:abort");
              throw error;
            }
          },
          async endSession() { events.push("session:end"); },
        };
        return activeSession;
      },
    },
    runWithTenant: async (scope, callback) => {
      assert.equal(scope.tenantId, tenantId);
      return callback();
    },
    AuditLog: {
      async create(rows, { session }) {
        assert.equal(session, activeSession);
        assert.equal(rows[0].action, "system.demo_cleanup.receipt_recorded");
        assert.equal(rows[0].metadata.mode, "receipt_only_no_cleanup_execution");
        audits.push(...rows);
        events.push("audit");
      },
    },
    NotificationOutbox: { async create() { throw new Error("no notification expected"); } },
    DemoCleanupReceipt,
  };
  return { dependencies, receipts, audits, events, queryBounds };
}

test("rejects a pre-aborted MAD receipt caller before opening a database session", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("request disconnected");
  controller.abort(abortError);
  await assert.rejects(
    () => recordDemoCleanupReceipt(input({ signal: controller.signal }), h.dependencies),
    error => error === abortError,
  );
  assert.deepEqual(h.events, []);
  assert.equal(h.receipts.length, 0);
  assert.equal(h.audits.length, 0);
});

test("rejects invalid MAD receipt cancellation values before opening a database session", async () => {
  const h = harness();
  await assert.rejects(
    () => recordDemoCleanupReceipt(input({ signal: { aborted: false } }), h.dependencies),
    /MAD_CLEANUP_RECEIPT_SERVICE_ARGUMENTS_INVALID/,
  );
  assert.deepEqual(h.events, []);
});

test("MAD receipt recording remains backward compatible when no caller signal is supplied", async () => {
  const h = harness();
  const result = await recordDemoCleanupReceipt(input(), h.dependencies);
  assert.equal(result.persisted, true);
  assert.equal(result.cleanupExecuted, false);
});

test("persists a tenant-scoped immutable receipt and audit in one transaction without executing cleanup", async () => {
  const h = harness();
  const result = await recordDemoCleanupReceipt(input(), h.dependencies);
  assert.equal(result.persisted, true);
  assert.equal(result.duplicate, false);
  assert.equal(result.cleanupExecuted, false);
  assert.equal(result.outcomeCount, plannedTargets.length);
  assert.equal(h.receipts.length, 1);
  assert.deepEqual(h.queryBounds, [10_000]);
  assert.equal(h.receipts[0].tenantId, tenantId);
  assert.equal(h.receipts[0].actorId, actorId);
  assert.equal(h.receipts[0].appendOnly, true);
  assert.equal(h.receipts[0].rawPayloadsIncluded, false);
  assert.equal(h.receipts[0].secretsIncluded, false);
  assert.equal(h.audits.length, 1);
  assert.deepEqual(h.events.slice(-3), ["audit", "transaction:commit", "session:end"]);
});

test("replays an identical idempotency key and receipt without a duplicate insert", async () => {
  const h = harness();
  const first = await recordDemoCleanupReceipt(input(), h.dependencies);
  const second = await recordDemoCleanupReceipt(input(), h.dependencies);
  assert.equal(first.receiptHash, second.receiptHash);
  assert.equal(second.duplicate, true);
  assert.equal(h.receipts.length, 1);
  assert.equal(h.audits.length, 2);
});

test("fails closed on idempotency-key reuse with different receipt content", async () => {
  const h = harness();
  await recordDemoCleanupReceipt(input(), h.dependencies);
  await assert.rejects(() => recordDemoCleanupReceipt(input({
    outcomes: outcomes.map(item => item.model === "Member"
      ? { ...item, evidenceRef: "different-proof" } : item),
  }), h.dependencies), /IDEMPOTENCY_CONFLICT/);
  assert.equal(h.receipts.length, 1);
  assert.ok(h.events.includes("transaction:abort"));
});

test("rolls back receipt persistence when append-only audit persistence fails", async () => {
  const h = harness();
  h.dependencies.AuditLog.create = async () => { throw new Error("audit unavailable"); };
  await assert.rejects(() => recordDemoCleanupReceipt(input(), h.dependencies), /audit unavailable/);
  assert.equal(h.receipts.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("does not report receipt success or retain receipt/audit writes when transaction commit fails", async () => {
  const h = harness({ commitFailure: true });
  await assert.rejects(() => recordDemoCleanupReceipt(input(), h.dependencies), /transaction commit failed/);
  assert.equal(h.receipts.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("receipt"));
  assert.ok(h.events.includes("audit"));
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("transaction:commit"));
  assert.equal(h.events.at(-1), "session:end");
});

test("rejects malformed actor and hostile top-level input before persistence", async () => {
  const h = harness();
  await assert.rejects(() => recordDemoCleanupReceipt(input({ actorId: "not-an-object-id" }), h.dependencies),
    /ARGUMENTS_INVALID/);
  const hostile = new Proxy(input(), { ownKeys() { throw new Error("hostile"); } });
  await assert.rejects(() => recordDemoCleanupReceipt(hostile, h.dependencies), /INPUT_INVALID/);
  assert.equal(h.receipts.length, 0);
});

test("fails closed when the receipt idempotency query cannot enforce a deadline", async () => {
  const h = harness();
  h.dependencies.DemoCleanupReceipt.findOne = () => ({ session: async () => null });
  await assert.rejects(() => recordDemoCleanupReceipt(input(), h.dependencies),
    /MAD_CLEANUP_RECEIPT_QUERY_ADAPTER_INVALID/);
  assert.equal(h.receipts.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
});
