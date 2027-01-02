import test from "node:test";
import assert from "node:assert/strict";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";

const tenantScope = { tenantId: "0123456789abcdef01234567", tenantSlug: "tenant-a" };
const actorId = "abcdef0123456789abcdef01";
const notification = {
  recipientAccountId: "111111111111111111111111",
  category: "security", title: "Security notice", body: "A security event occurred.",
  idempotencyKey: "security:event:123",
};

function harness({ auditFails = false, outboxFails = false, webhookOutboxFails = false, commitFails = false } = {}) {
  const events = [];
  let transactionOptions;
  const session = {
    async withTransaction(callback, options) {
      transactionOptions = options;
      events.push("transaction:start");
      try { const result = await callback(); if (commitFails) throw new Error("transaction commit unavailable"); events.push("transaction:commit"); return result; }
      catch (error) { events.push("transaction:abort"); throw error; }
    },
    async endSession() { events.push("session:end"); },
  };
  const deps = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant(scope, callback) {
      events.push("tenant:" + scope.tenantId);
      return callback();
    },
    AuditLog: { async create(rows, options) {
      assert.equal(options.session, session);
      events.push("audit:" + rows.length);
      if (auditFails) throw new Error("audit unavailable");
    } },
    WebhookDeliveryOutbox: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].tenantId, tenantScope.tenantId);
      events.push("webhook-outbox:" + rows.length);
      if (webhookOutboxFails) throw new Error("webhook outbox unavailable");
    } },
    NotificationOutbox: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].tenantId, tenantScope.tenantId);
      events.push("outbox:" + rows.length);
      if (outboxFails) throw new Error("outbox unavailable");
    } },
  };
  return { deps, events, session, get transactionOptions() { return transactionOptions; } };
}

test("uses snapshot reads and majority-acknowledged primary transaction commits", async () => {
  const h = harness();
  await commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", mutate: async () => true,
  }, h.deps);
  assert.deepEqual(h.transactionOptions, {
    readConcern: { level: "snapshot" },
    writeConcern: { w: "majority" },
    readPreference: "primary",
    maxCommitTimeMS: 10_000,
  });
});

test("domain mutation, audit and notification outbox share one tenant transaction", async () => {
  const { deps, events, session } = harness();
  const result = await commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", metadata: { changedFields: ["bio", "visibility"] },
    notifications: [notification],
    async mutate(context) {
      assert.equal(context.session, session);
      assert.equal(context.tenantId, tenantScope.tenantId);
      events.push("domain");
      return { saved: true };
    },
  }, deps);
  assert.deepEqual(result, { saved: true });
  assert.deepEqual(events, ["session:start", "transaction:start", "tenant:" + tenantScope.tenantId, "domain", "audit:1", "outbox:1", "transaction:commit", "session:end"]);
});

test("audit failure aborts the transaction and prevents outbox insertion", async () => {
  const { deps, events } = harness({ auditFails: true });
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", mutate: async () => { events.push("domain"); return true; },
    notifications: [notification],
  }, deps), /audit unavailable/);
  assert.ok(events.includes("transaction:abort"));
  assert.ok(!events.some((event) => event.startsWith("outbox:")));
  assert.equal(events.at(-1), "session:end");
});

test("outbox failure aborts the domain and audit transaction", async () => {
  const { deps, events } = harness({ outboxFails: true });
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", mutate: async () => { events.push("domain"); return true; },
    notifications: [notification],
  }, deps), /outbox unavailable/);
  assert.ok(events.includes("transaction:abort"));
  assert.equal(events.at(-1), "session:end");
});

test("refuses secret-bearing audit metadata and invalid actor before opening a session", async () => {
  const { deps, events } = harness();
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", metadata: { accessToken: "must-not-log" }, mutate: async () => true,
  }, deps), /AUDIT_METADATA_SENSITIVE_FIELD_FORBIDDEN/);
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId: "not-an-object-id", action: "member.profile.updated",
    targetType: "Member", targetId: "member-123", mutate: async () => true,
  }, deps), /TENANT_MUTATION_ARGUMENTS_INVALID/);
  assert.deepEqual(events, []);
});

test("caller cancellation after an awaited domain mutation aborts before audit persistence", async () => {
  const { deps, events } = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected");
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", signal: controller.signal,
    mutate: async () => {
      events.push("domain");
      controller.abort(abortError);
      return true;
    },
  }, deps), error => error === abortError);
  assert.ok(events.includes("transaction:abort"));
  assert.ok(!events.some(event => event.startsWith("audit:")));
  assert.equal(events.at(-1), "session:end");
});

test("rejects a pre-aborted caller before opening a database session", async () => {
  const { deps, events } = harness();
  const controller = new AbortController();
  const abortError = new Error("already disconnected");
  controller.abort(abortError);
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", signal: controller.signal, mutate: async () => true,
  }, deps), error => error === abortError);
  assert.deepEqual(events, []);
});

test("always closes the session when the domain callback fails", async () => {
  const { deps, events } = harness();
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", mutate: async () => { throw new Error("domain rejected"); },
  }, deps), /domain rejected/);
  assert.ok(events.includes("transaction:abort"));
  assert.equal(events.at(-1), "session:end");
});


test("notification and audit metadata arrays are read through own data descriptors", async () => {
  const { deps, events } = harness();
  let notificationGets = 0;
  let metadataGets = 0;
  const notificationArray = new Proxy([notification], {
    get() { notificationGets += 1; throw new Error("notification get trap"); },
  });
  const metadataArray = new Proxy(["bio"], {
    get() { metadataGets += 1; throw new Error("metadata get trap"); },
  });
  const result = await commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", metadata: { changedFields: metadataArray },
    notifications: notificationArray, mutate: async () => true,
  }, deps);
  assert.equal(result, true);
  assert.equal(notificationGets, 0);
  assert.equal(metadataGets, 0);
  assert.ok(events.includes("outbox:1"));
});

test("sparse and accessor-backed notification arrays fail before opening a session", async () => {
  const { deps, events } = harness();
  const sparse = new Array(1);
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", notifications: sparse, mutate: async () => true,
  }, deps), /TENANT_MUTATION_NOTIFICATIONS_INVALID/);
  const accessor = [notification];
  Object.defineProperty(accessor, "0", { enumerable: true, get() { throw new Error("must not run"); } });
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", notifications: accessor, mutate: async () => true,
  }, deps), /TENANT_MUTATION_NOTIFICATIONS_INVALID/);
  assert.deepEqual(events, []);
});


test("application actors can append audit evidence without inventing an Account identity", async () => {
  const { deps, events, session } = harness();
  deps.AuditLog.create = async (rows, options) => {
    assert.equal(options.session, session);
    assert.equal(rows[0].actorType, "application");
    assert.equal(Object.hasOwn(rows[0], "actorId"), false);
    events.push("audit:application");
  };
  const result = await commitTenantMutation({
    tenantScope, actorType: "application", action: "woocommerce.webhook.received",
    targetType: "WooCommerceWebhookReceipt", targetId: "delivery-501",
    metadata: { topic: "order.updated" }, mutate: async ({ actorType, actorId }) => {
      assert.equal(actorType, "application");
      assert.equal(actorId, undefined);
      return true;
    },
  }, deps);
  assert.equal(result, true);
  assert.ok(events.includes("audit:application"));
});

test("rejects missing user actors and Account IDs on non-user actor types", async () => {
  const { deps, events } = harness();
  await assert.rejects(() => commitTenantMutation({
    tenantScope, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", mutate: async () => true,
  }, deps), /ARGUMENTS_INVALID/);
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorType: "application", actorId, action: "woocommerce.webhook.received",
    targetType: "WooCommerceWebhookReceipt", targetId: "delivery-501", mutate: async () => true,
  }, deps), /ARGUMENTS_INVALID/);
  assert.deepEqual(events, []);
});


test("webhook delivery outbox and domain mutation share one transaction", async () => {
  const { deps, events, session } = harness();
  const result = await commitTenantMutation({
    tenantScope, actorType: "application", action: "developer.webhook.replay_claimed",
    targetType: "DeveloperWebhookReplayClaim", targetId: "event-123",
    webhookOutboxRecords: [{
      deliveryId: "tenant:event-123", providerId: "provider-a", endpointId: "endpoint-a",
      eventId: "event-123", payloadRef: "encrypted-payload:opaque-ref",
      availableAtSeconds: 1000, maxAttempts: 8,
    }],
    mutate: async ({ session: active }) => { assert.equal(active, session); events.push("claim"); return true; },
  }, deps);
  assert.equal(result, true);
  assert.deepEqual(events, [
    "session:start", "transaction:start", "tenant:" + tenantScope.tenantId,
    "claim", "audit:1", "webhook-outbox:1", "transaction:commit", "session:end",
  ]);
});

test("webhook outbox failure aborts the claim and audit transaction", async () => {
  const { deps, events } = harness({ webhookOutboxFails: true });
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorType: "application", action: "developer.webhook.replay_claimed",
    targetType: "DeveloperWebhookReplayClaim", targetId: "event-123",
    webhookOutboxRecords: [{
      deliveryId: "tenant:event-123", providerId: "provider-a", endpointId: "endpoint-a",
      eventId: "event-123", payloadRef: "encrypted-payload:opaque-ref",
      availableAtSeconds: 1000, maxAttempts: 8,
    }],
    mutate: async () => true,
  }, deps), /webhook outbox unavailable/);
  assert.ok(events.includes("transaction:abort"));
  assert.ok(!events.includes("transaction:commit"));
  assert.equal(events.at(-1), "session:end");
});

test("rejects malformed webhook outbox records before opening a session", async () => {
  const { deps, events } = harness();
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorType: "application", action: "developer.webhook.replay_claimed",
    targetType: "DeveloperWebhookReplayClaim", targetId: "event-123",
    webhookOutboxRecords: [{
      deliveryId: "tenant:event-123", providerId: "provider-a", endpointId: "endpoint-a",
      eventId: "event-123", payloadRef: "encrypted-payload:opaque-ref",
      availableAtSeconds: -1, maxAttempts: 8,
    }],
    mutate: async () => true,
  }, deps), /TENANT_MUTATION_WEBHOOK_OUTBOX_RECORD_INVALID/);
  assert.deepEqual(events, []);
});


test("transaction commit failure rejects the result and always closes the session", async () => {
  const { deps, events } = harness({ commitFails: true });
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123",
    mutate: async () => { events.push("domain"); return { saved: true }; },
  }, deps), /transaction commit unavailable/);
  assert.ok(events.includes("domain"));
  assert.ok(events.includes("audit:1"));
  assert.ok(!events.includes("transaction:commit"));
  assert.ok(events.includes("transaction:abort"));
  assert.equal(events.at(-1), "session:end");
});


test("bounds total UTF-8 audit metadata size before opening a database session", async () => {
  const { deps, events } = harness();
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", metadata: { description: "x".repeat(65 * 1024) },
    mutate: async () => true,
  }, deps), /AUDIT_METADATA_SIZE_EXCEEDED/);
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", metadata: { description: "€".repeat(22_000) },
    mutate: async () => true,
  }, deps), /AUDIT_METADATA_SIZE_EXCEEDED/);
  assert.deepEqual(events, []);
});

test("bounds audit metadata node count before opening a database session", async () => {
  const { deps, events } = harness();
  const oversized = Array.from({ length: 25 }, () => Array.from({ length: 100 }, () => "x"));
  await assert.rejects(() => commitTenantMutation({
    tenantScope, actorId, action: "member.profile.updated", targetType: "Member",
    targetId: "member-123", metadata: { values: oversized },
    mutate: async () => true,
  }, deps), /AUDIT_METADATA_SIZE_EXCEEDED/);
  assert.deepEqual(events, []);
});
