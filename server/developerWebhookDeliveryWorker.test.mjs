import test from "node:test";
import assert from "node:assert/strict";
import { runDeveloperWebhookDeliveryOnce } from "./developerWebhookDeliveryWorker.mjs";

const claimed = (overrides = {}) => ({
  tenantId: "aaaaaaaaaaaaaaaaaaaaaaaa",
  deliveryId: "delivery-1",
  providerId: "provider-a",
  endpointId: "endpoint-a",
  eventId: "event-a",
  payloadRef: "encrypted-object:opaque-ref",
  attemptCount: 1,
  maxAttempts: 8,
  leaseToken: "lease-token-123456789",
  leaseUntilSeconds: 1060,
  ...overrides,
});

function harness({ claim = claimed(), sendError = null, finish = true, fail = true } = {}) {
  const calls = [];
  return {
    calls,
    deps: {
      repository: {
        async claimDue(args) { calls.push(["claim", args]); return claim; },
        async finish(args) { calls.push(["finish", args]); return finish; },
        async fail(args) { calls.push(["fail", args]); return fail; },
      },
      payloadStore: { async get(args) { calls.push(["payload", args]); return Buffer.from("signed-payload"); } },
      transport: {
        async sendSigned(args) {
          calls.push(["send", { ...args, payload: "<redacted>" }]);
          if (sendError) throw sendError;
          return { status: 202 };
        },
      },
    },
  };
}

test("claims, loads and sends only after a committed lease, then completes with lease CAS", async () => {
  const h = harness();
  const result = await runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps);
  assert.deepEqual(result, { processed: true, delivered: true });
  assert.deepEqual(h.calls.map(x => x[0]), ["claim", "payload", "send", "finish"]);
  assert.equal(h.calls[2][1].idempotencyKey, "aaaaaaaaaaaaaaaaaaaaaaaa:delivery-1");
  assert.equal(h.calls[3][1].leaseToken, "lease-token-123456789");
});

test("returns cleanly when no due delivery exists", async () => {
  const h = harness({ claim: null });
  assert.deepEqual(await runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps),
    { processed: false, reason: "no_due_delivery" });
  assert.deepEqual(h.calls.map(x => x[0]), ["claim"]);
});

test("persists retryable failure using lease and attempt compare-and-swap", async () => {
  const h = harness({ sendError: Object.assign(new Error("temporary"), { retryable: true }) });
  const result = await runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps);
  assert.equal(result.state, "retry_wait");
  const failure = h.calls.find(x => x[0] === "fail")[1];
  assert.equal(failure.nextAttemptAtSeconds, 1030);
  assert.equal(failure.expectedAttemptCount, 1);
});

test("permanent failures go to dead letter", async () => {
  const h = harness({ sendError: new Error("invalid destination") });
  const result = await runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps);
  assert.equal(result.state, "dead_letter");
});

test("rejects invalid lease claim before reading payload", async () => {
  const h = harness({ claim: claimed({ leaseUntilSeconds: 999 }) });
  await assert.rejects(() => runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps),
    /WEBHOOK_WORKER_CLAIM_INVALID/);
  assert.deepEqual(h.calls.map(x => x[0]), ["claim"]);
});

test("does not claim a worker dependency can provide caller-controlled destinations", async () => {
  const h = harness();
  await runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps);
  const sent = h.calls.find(x => x[0] === "send")[1];
  assert.equal(Object.hasOwn(sent, "url"), false);
  assert.equal(Object.hasOwn(sent, "tenantId"), false);
});
