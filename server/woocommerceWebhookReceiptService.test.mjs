import test from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { receiveWooCommerceWebhook } from "./woocommerceWebhookReceiptService.mjs";

const secret = "test-only-secret-material-with-32-bytes-minimum";
const rawBody = Buffer.from(JSON.stringify({ id: 501, status: "processing" }));
const tenantScope = { tenantId: "0123456789abcdef01234567", tenantSlug: "tenant-a" };
const storeId = "111111111111111111111111";
const storeContext = {
  tenantId: tenantScope.tenantId, storeId, storeOrigin: "https://shop.example.com",
  environment: "production", allowedTopics: ["order.created", "order.updated"],
};
const headers = () => ({
  signature: createHmac("sha256", secret).update(rawBody).digest("base64"),
  deliveryId: "delivery-501", topic: "order.updated",
  source: "https://shop.example.com/", rawBody,
});
const input = (overrides = {}) => ({
  tenantScope, storeId, headers: headers(), receivedAt: "2026-12-29T18:00:00.000Z",
  ...overrides,
});

function harness({ existing = null, failCreate = false, failCleanup = false, commitFailure = false, raceDuplicate = null, duplicatePayloadRef = "encrypted-object-501" } = {}) {
  const events = [];
  const queryBounds = [];
  const session = {
    async withTransaction(callback) {
      events.push("transaction:start");
      try { const result = await callback(); if (commitFailure) throw new Error("transaction commit failed"); events.push("transaction:commit"); return result; }
      catch (error) { events.push("transaction:abort"); throw error; }
    },
    async endSession() { events.push("session:end"); },
  };
  let persisted = null;
  const deps = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant(scope, callback) { events.push("tenant:" + scope.tenantId); return callback(); },
    AuditLog: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].action, "woocommerce.webhook.received");
      assert.equal(rows[0].actorType, "application");
      assert.equal(Object.hasOwn(rows[0], "actorId"), false);
      assert.equal("rawBody" in rows[0].metadata, false);
      events.push("audit");
    } },
    NotificationOutbox: { async create() { throw new Error("no notifications expected"); } },
    WooCommerceWebhookReceipt: {
      findOne(filter) {
        assert.equal(filter.tenantId, tenantScope.tenantId);
        events.push("receipt:lookup");
        const result = events.filter((event) => event === "receipt:lookup").length > 1 ? raceDuplicate : existing;
        return {
          maxTimeMS(value) {
            queryBounds.push(value);
            return Promise.resolve(result);
          },
        };
      },
      async create(rows, options) {
        assert.equal(options.session, session);
        assert.equal(rows[0].tenantId, tenantScope.tenantId);
        assert.equal(rows[0].bodySha256.length, 64);
        assert.equal("rawBody" in rows[0], false);
        events.push("receipt:create");
        if (failCreate === "duplicate") { const error = new Error("duplicate receipt"); error.code = 11000; throw error; }
        if (failCreate) throw new Error("receipt write failed");
        return [{ _id: "222222222222222222222222" }];
      },
    },
    resolveTrustedStoreContext: async ({ tenantId, storeId: requestedStore }) => {
      assert.equal(tenantId, tenantScope.tenantId);
      assert.equal(requestedStore, storeId);
      events.push("store:resolve");
      return storeContext;
    },
    getWebhookSecret: async () => { events.push("secret:load"); return secret; },
    persistEncryptedPayload: async ({ rawBody: bytes, tenantId, storeId: requestedStore }) => {
      assert.ok(Buffer.isBuffer(bytes));
      assert.equal(tenantId, tenantScope.tenantId);
      assert.equal(requestedStore, storeId);
      persisted = "encrypted-object-501";
      events.push("payload:persist");
      return persisted;
    },
    deleteEncryptedPayload: async ({ encryptedPayloadRef }) => {
      assert.equal(encryptedPayloadRef, persisted);
      events.push("payload:delete");
      if (failCleanup) throw new Error("cleanup failed");
    },
  };
  return { deps, events, queryBounds };
}

test("verifies, encrypts and records a tenant-scoped immutable receipt with audit in one transaction", async () => {
  const { deps, events, queryBounds } = harness();
  const result = await receiveWooCommerceWebhook(input(), deps);
  assert.equal(result.accepted, true);
  assert.equal(result.duplicate, false);
  assert.deepEqual(queryBounds, [10_000]);
  assert.equal(result.deliveryId, "delivery-501");
  assert.ok(events.includes("payload:persist"));
  assert.ok(events.includes("receipt:create"));
  assert.ok(events.includes("audit"));
  assert.deepEqual(events.slice(-4), ["receipt:create", "audit", "transaction:commit", "session:end"]);
});


test("cleans encrypted payload and rejects success when receipt transaction commit fails", async () => {
  const { deps, events } = harness({ commitFailure: true });
  await assert.rejects(() => receiveWooCommerceWebhook(input(), deps), /transaction commit failed/);
  assert.ok(events.includes("receipt:create"));
  assert.ok(events.includes("audit"));
  assert.ok(events.includes("transaction:abort"));
  assert.ok(events.includes("payload:delete"));
  assert.ok(events.includes("session:end"));
  assert.equal(events.at(-1), "payload:delete");
});

test("returns an idempotent duplicate without persisting a second payload", async () => {
  const { deps, events, queryBounds } = harness({ existing: { _id: "existing", bodySha256: createHash("sha256").update(rawBody).digest("hex"), storeId, topic: "order.updated" } });
  const result = await receiveWooCommerceWebhook(input(), deps);
  assert.equal(result.duplicate, true);
  assert.deepEqual(queryBounds, [10_000]);
  assert.ok(!events.includes("payload:persist"));
  assert.ok(!events.includes("session:start"));
});

test("rejects invalid signatures before encrypted payload storage", async () => {
  const { deps, events } = harness();
  const bad = headers();
  bad.signature = "A".repeat(44);
  await assert.rejects(() => receiveWooCommerceWebhook(input({ headers: bad }), deps), /WEBHOOK_REJECTED/);
  assert.ok(!events.includes("payload:persist"));
});

test("cleans encrypted payload if the receipt transaction fails", async () => {
  const { deps, events, queryBounds } = harness({ failCreate: true });
  await assert.rejects(() => receiveWooCommerceWebhook(input(), deps), /receipt write failed/);
  assert.ok(events.includes("transaction:abort"));
  assert.ok(events.includes("payload:delete"));
  assert.deepEqual(queryBounds, [10_000]);
});

test("fails closed when payload cleanup fails after a transaction error", async () => {
  const { deps } = harness({ failCreate: true, failCleanup: true });
  await assert.rejects(() => receiveWooCommerceWebhook(input(), deps), /PAYLOAD_CLEANUP_REQUIRED/);
});

test("rejects trusted store context from another tenant or store", async () => {
  const { deps, events } = harness();
  deps.resolveTrustedStoreContext = async () => ({ ...storeContext, tenantId: "999999999999999999999999" });
  await assert.rejects(() => receiveWooCommerceWebhook(input(), deps), /STORE_SCOPE_MISMATCH/);
  assert.ok(!events.includes("payload:persist"));
});


test("rejects oversized raw body before encrypted storage or transaction", async () => {
  const { deps, events } = harness();
  const oversized = headers();
  oversized.rawBody = Buffer.alloc(1_048_577);
  await assert.rejects(() => receiveWooCommerceWebhook(input({ headers: oversized }), deps), /BODY_INVALID/);
  assert.ok(!events.includes("payload:persist"));
  assert.ok(!events.includes("session:start"));
});


test("rejects reused delivery IDs when the body hash, store or topic differs", async () => {
  const { deps, events } = harness({
    existing: { _id: "existing", bodySha256: "b".repeat(64), storeId, topic: "order.updated" },
  });
  await assert.rejects(() => receiveWooCommerceWebhook(input(), deps), /DELIVERY_ID_COLLISION/);
  assert.ok(!events.includes("payload:persist"));
});

test("preserves a deduplicated encrypted payload when a concurrent receipt wins with the same object reference", async () => {
  const winner = {
    _id: "winner",
    bodySha256: createHash("sha256").update(rawBody).digest("hex"),
    storeId, topic: "order.updated",
    encryptedPayloadRef: "encrypted-object-501",
  };
  const { deps, events } = harness({ failCreate: "duplicate", raceDuplicate: winner });
  const result = await receiveWooCommerceWebhook(input(), deps);
  assert.equal(result.duplicate, true);
  assert.ok(!events.includes("payload:delete"));
});

test("cleans a distinct losing encrypted object after a concurrent receipt wins", async () => {
  const winner = {
    _id: "winner",
    bodySha256: createHash("sha256").update(rawBody).digest("hex"),
    storeId, topic: "order.updated",
    encryptedPayloadRef: "winner-encrypted-object",
  };
  const { deps, events, queryBounds } = harness({
    failCreate: "duplicate", raceDuplicate: winner, duplicatePayloadRef: "loser-encrypted-object",
  });
  const result = await receiveWooCommerceWebhook(input(), deps);
  assert.equal(result.duplicate, true);
  assert.ok(events.includes("payload:delete"));
  assert.deepEqual(queryBounds, [10_000, 10_000]);
});

test("preserves a shared object reference even when the duplicate delivery identity collides", async () => {
  const winner = {
    _id: "winner", bodySha256: "b".repeat(64), storeId, topic: "order.updated",
    encryptedPayloadRef: "encrypted-object-501",
  };
  const { deps, events } = harness({ failCreate: "duplicate", raceDuplicate: winner });
  await assert.rejects(() => receiveWooCommerceWebhook(input(), deps), /DELIVERY_ID_COLLISION/);
  assert.ok(!events.includes("payload:delete"));
});

test("fails closed before payload storage when receipt lookup cannot enforce a deadline", async () => {
  const h = harness();
  h.deps.WooCommerceWebhookReceipt.findOne = () => Promise.resolve(null);
  await assert.rejects(() => receiveWooCommerceWebhook(input(), h.deps),
    /WOOCOMMERCE_WEBHOOK_RECEIPT_QUERY_INVALID/);
  assert.ok(!h.events.includes("payload:persist"));
  assert.ok(!h.events.includes("receipt:create"));
  assert.ok(!h.events.includes("audit"));
});
