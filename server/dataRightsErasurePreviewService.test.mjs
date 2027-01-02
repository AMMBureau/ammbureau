import test from "node:test";
import assert from "node:assert/strict";
import { createErasurePreview } from "./dataRightsErasurePreviewService.mjs";

const tenantScope = { tenantId: "0123456789abcdef01234567", tenantSlug: "tenant-a" };
const subjectId = "111111111111111111111111";
const reviewerId = "222222222222222222222222";
const approverId = "333333333333333333333333";
const actorId = "555555555555555555555555";
const requestId = "444444444444444444444444";
const now = "2026-12-29T18:00:00.000Z";
const category = {
  key: "member-profile", label: "Member profile", count: 1,
  countCoverage: "database_count", source: "member_inventory",
  status: "reviewed", sharedData: false, proposedAction: "manual_review",
};
function harness({ status = "approved", holds = [], complete = true, authorized = true, saveFails = false, commitFailure = false } = {}) {
  const events = [];
  const queryBounds = [];
  const queryLimits = [];
  const session = {
    async withTransaction(callback) {
      events.push("transaction:start");
      try { const result = await callback(); if (commitFailure) throw new Error("transaction commit failed"); events.push("transaction:commit"); return result; }
      catch (error) { events.push("transaction:abort"); throw error; }
    },
    async endSession() { events.push("session:end"); },
  };
  const plan = { _id: "666666666666666666666666" };
  const deps = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant(scope, callback) { assert.equal(scope.tenantId, tenantScope.tenantId); return callback(); },
    AuditLog: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].action, "data_rights.erasure.preview_created");
      assert.equal(rows[0].metadata.executionEnabled, false);
      events.push("audit");
    } },
    NotificationOutbox: { async create() { throw new Error("no notification expected"); } },
    DataRightsRequest: { findOne(filter) {
      assert.deepEqual(filter, { _id: requestId, tenantId: tenantScope.tenantId });
      return { maxTimeMS(value) { queryBounds.push(value); return { session: async (used) => {
        assert.equal(used, session); events.push("request:load");
        return { _id: requestId, accountId: subjectId, requestType: "account_deletion",
          status, reviewedBy: reviewerId, approvedBy: approverId };
      } }; } };
    } },
    ErasureLegalHold: { find(filter) {
      assert.equal(filter.tenantId, tenantScope.tenantId);
      assert.equal(filter.targetId, subjectId);
      return { limit(value) { queryLimits.push(value); return { maxTimeMS(maxTime) { queryBounds.push(maxTime); return { session: async (used) => { assert.equal(used, session); events.push("holds:load"); return holds; } }; } }; } };
    } },
    ErasurePlan: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].tenantId, tenantScope.tenantId);
      assert.equal(rows[0].executorAvailable, false);
      assert.equal(rows[0].policyApproved, false);
      assert.equal(rows[0].executedAt, null);
      events.push("plan:create");
      if (saveFails) throw new Error("plan persistence failed");
      return [plan];
    } },
    authorizeErasurePreview: async ({ tenantId, actorId: actor }) => {
      assert.equal(tenantId, tenantScope.tenantId);
      assert.equal(actor, actorId);
      events.push("authorize");
      return authorized;
    },
    collectErasureInventory: async ({ tenantId, subjectAccountId }) => {
      assert.equal(tenantId, tenantScope.tenantId);
      assert.equal(subjectAccountId, subjectId);
      events.push("inventory");
      return { categories: [category], complete, blockers: [], inventoryVersion: "inventory-v1" };
    },
  };
  return { deps, events, session, queryBounds, queryLimits };
}
const input = () => ({ tenantScope, actorId, requestId, now });

test("creates tenant-scoped preview with audit in one transaction and no execution", async () => {
  const { deps, events, session, queryBounds, queryLimits } = harness();
  const result = await createErasurePreview(input(), deps);
  assert.deepEqual(queryBounds, [10000, 10000]);
  assert.deepEqual(queryLimits, [101]);
  assert.deepEqual(result, {
    planId: "666666666666666666666666", requestId, status: "preview_only",
    categoryCount: 1, activeHoldCount: 0, inventoryComplete: true,
    executionEnabled: false, exportExecuted: false, erasureExecuted: false,
  });
  assert.deepEqual(events.slice(-4), ["plan:create", "audit", "transaction:commit", "session:end"]);
});


test("does not return an erasure preview success result when tenant transaction commit fails", async () => {
  const { deps, events } = harness({ commitFailure: true });
  await assert.rejects(() => createErasurePreview(input(), deps), /transaction commit failed/);
  assert.ok(events.includes("plan:create"));
  assert.ok(events.includes("audit"));
  assert.ok(!events.includes("transaction:commit"));
  assert.ok(events.includes("transaction:abort"));
  assert.equal(events.at(-1), "session:end");
});

test("active legal holds block preview and are retained as tenant-scoped evidence", async () => {
  const { deps } = harness({ holds: [{ _id: "777777777777777777777777" }] });
  const result = await createErasurePreview(input(), deps);
  assert.equal(result.status, "blocked_by_hold");
  assert.equal(result.activeHoldCount, 1);
});

test("incomplete inventory and supplied blockers produce policy-blocked preview", async () => {
  const { deps } = harness({ complete: false });
  const result = await createErasurePreview(input(), deps);
  assert.equal(result.status, "policy_blocked");
  assert.equal(result.inventoryComplete, false);
});

test("requires an approved deletion request and independent actor authorization", async () => {
  const pending = harness({ status: "in_review" });
  await assert.rejects(() => createErasurePreview(input(), pending.deps), /APPROVED_INDEPENDENT_REQUEST_REQUIRED/);
  const denied = harness({ authorized: false });
  await assert.rejects(() => createErasurePreview(input(), denied.deps), /ACTOR_NOT_AUTHORIZED/);
  assert.ok(!denied.events.includes("plan:create"));
});

test("transaction aborts plan and audit together when persistence fails", async () => {
  const { deps, events } = harness({ saveFails: true });
  await assert.rejects(() => createErasurePreview(input(), deps), /plan persistence failed/);
  assert.ok(!events.includes("audit"));
  assert.ok(events.includes("transaction:abort"));
});

test("rejects caller-supplied inventory and malformed category evidence", async () => {
  const { deps } = harness();
  await assert.rejects(() => createErasurePreview({ ...input(), categories: [category] }, deps), /INPUT_INVALID/);
  deps.collectErasureInventory = async () => ({
    categories: [{ ...category, proposedAction: "execute" }],
    complete: true, blockers: [], inventoryVersion: "inventory-v1",
  });
  await assert.rejects(() => createErasurePreview(input(), deps), /CATEGORY_INVALID/);
});

test("rejects oversized and sparse inventory collections", async () => {
  const { deps } = harness();
  deps.collectErasureInventory = async () => ({
    categories: new Array(1), complete: true, blockers: [], inventoryVersion: "inventory-v1",
  });
  await assert.rejects(() => createErasurePreview(input(), deps), /CATEGORIES_INVALID/);
});
 
test("fails closed when the legal-hold query cannot enforce a result limit", async () => {
  const { deps, events } = harness();
  deps.ErasureLegalHold.find = () => ({ maxTimeMS() { return { session: async () => [] }; } });
  await assert.rejects(() => createErasurePreview(input(), deps), /QUERY_ADAPTER_INVALID/);
  assert.ok(!events.includes("plan:create"));
  assert.ok(!events.includes("audit"));
});


test("bounds a stalled trusted inventory collector, aborts it and creates no plan or audit", async () => {
  const { deps, events } = harness();
  deps.inventoryTimeoutMs = 5;
  let receivedSignal;
  deps.collectErasureInventory = async ({ signal }) => {
    receivedSignal = signal;
    return new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
  };
  await assert.rejects(() => createErasurePreview(input(), deps),
    /ERASURE_PREVIEW_INVENTORY_TIMEOUT/);
  assert.equal(receivedSignal.aborted, true);
  assert.ok(events.includes("transaction:abort"));
  assert.ok(!events.includes("plan:create"));
  assert.ok(!events.includes("audit"));
  assert.equal(events.at(-1), "session:end");
});

test("caller cancellation aborts trusted inventory collection and rolls back preview", async () => {
  const { deps, events } = harness();
  const controller = new AbortController();
  const abortError = new Error("request disconnected");
  let receivedSignal;
  deps.collectErasureInventory = async ({ signal }) => {
    receivedSignal = signal;
    return new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
  };
  const pending = createErasurePreview({ ...input(), signal: controller.signal }, deps);
  await new Promise(resolve => setImmediate(resolve));
  controller.abort(abortError);
  await assert.rejects(pending, error => error === abortError);
  assert.equal(receivedSignal.aborted, true);
  assert.ok(events.includes("transaction:abort"));
  assert.ok(!events.includes("plan:create"));
  assert.ok(!events.includes("audit"));
  assert.equal(events.at(-1), "session:end");
});

test("rejects a pre-aborted erasure preview caller before opening a database session", async () => {
  const { deps, events } = harness();
  const controller = new AbortController();
  const abortError = new Error("already disconnected");
  controller.abort(abortError);
  await assert.rejects(
    () => createErasurePreview({ ...input(), signal: controller.signal }, deps),
    error => error === abortError,
  );
  assert.deepEqual(events, []);
});

test("rejects non-AbortSignal erasure preview cancellation values before opening a session", async () => {
  const { deps, events } = harness();
  await assert.rejects(
    () => createErasurePreview({ ...input(), signal: { aborted: false } }, deps),
    /ERASURE_PREVIEW_ARGUMENTS_INVALID/,
  );
  assert.deepEqual(events, []);
});

test("rejects invalid inventory operation deadlines before opening a transaction", async () => {
  for (const inventoryTimeoutMs of [0, -1, 30_001, 1.5, "1000"]) {
    const { deps, events } = harness();
    deps.inventoryTimeoutMs = inventoryTimeoutMs;
    await assert.rejects(() => createErasurePreview(input(), deps),
      /ERASURE_PREVIEW_ARGUMENTS_INVALID/);
    assert.deepEqual(events, []);
  }
});
