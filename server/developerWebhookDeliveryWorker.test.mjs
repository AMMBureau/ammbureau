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

function harness({ claim = claimed(), sendError = null, response = { status: 202 }, finish = true, fail = true, payload = Buffer.from("signed-payload") } = {}) {
  const calls = [];
  return {
    calls,
    deps: {
      repository: {
        async claimDue(args) { calls.push(["claim", args]); return claim; },
        async finish(args) { calls.push(["finish", args]); return finish; },
        async fail(args) { calls.push(["fail", args]); return fail; },
      },
      payloadStore: { async get(args) { calls.push(["payload", args]); return payload; } },
      transport: {
        async sendSigned(args) {
          calls.push(["send", { ...args, payload: "<redacted>" }]);
          if (sendError) throw sendError;
          return response;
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

test("bounds provider transport duration, aborts the send and records a retryable failure", async () => {
  const h = harness();
  let receivedSignal;
  h.deps.transport.sendSigned = async args => {
    receivedSignal = args.signal;
    return new Promise((resolve, reject) => {
      args.signal.addEventListener("abort", () => reject(new Error("transport_aborted")), { once: true });
    });
  };
  const result = await runDeveloperWebhookDeliveryOnce(
    { nowSeconds: 1000, transportTimeoutMs: 5 }, h.deps,
  );
  assert.equal(receivedSignal.aborted, true);
  assert.equal(result.delivered, false);
  assert.equal(result.state, "retry_wait");
  assert.equal(h.calls.find(x => x[0] === "fail")[1].reasonCode, "provider_retryable_failure");
});

test("bounds encrypted payload-store loading, aborts the adapter and records a retryable failure", async () => {
  const h = harness();
  let receivedSignal;
  h.deps.payloadStore.get = async args => {
    receivedSignal = args.signal;
    return new Promise((resolve, reject) => {
      args.signal.addEventListener("abort", () => reject(new Error("payload_load_aborted")), { once: true });
    });
  };
  const result = await runDeveloperWebhookDeliveryOnce(
    { nowSeconds: 1000, payloadLoadTimeoutMs: 5 }, h.deps,
  );
  assert.equal(receivedSignal.aborted, true);
  assert.equal(result.delivered, false);
  assert.equal(result.state, "retry_wait");
  assert.equal(h.calls.some(call => call[0] === "send"), false);
  assert.equal(h.calls.find(call => call[0] === "fail")[1].reasonCode, "provider_retryable_failure");
});

test("rejects invalid worker operation deadlines before claiming a delivery", async () => {
  for (const args of [
    { transportTimeoutMs: 0 }, { transportTimeoutMs: -1 }, { transportTimeoutMs: 30_001 },
    { transportTimeoutMs: 1.5 }, { transportTimeoutMs: "1000" },
    { repositoryTimeoutMs: 0 }, { repositoryTimeoutMs: -1 },
    { repositoryTimeoutMs: 30_001 }, { repositoryTimeoutMs: 1.5 },
    { repositoryTimeoutMs: "1000" },
    { payloadLoadTimeoutMs: 0 }, { payloadLoadTimeoutMs: -1 },
    { payloadLoadTimeoutMs: 30_001 }, { payloadLoadTimeoutMs: 1.5 },
    { payloadLoadTimeoutMs: "1000" },
  ]) {
    const h = harness();
    await assert.rejects(
      () => runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000, ...args }, h.deps),
      /WEBHOOK_WORKER_INPUT_INVALID/,
    );
    assert.deepEqual(h.calls, []);
  }
});

test("bounds a stalled atomic repository claim and exposes cancellation", async () => {
  const h = harness();
  let signal;
  h.deps.repository.claimDue = async args => {
    signal = args.signal;
    return new Promise(() => {});
  };
  await assert.rejects(
    () => runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000, repositoryTimeoutMs: 5 }, h.deps),
    error => error.message === "repository_claim_timeout",
  );
  assert.equal(signal.aborted, true);
  assert.deepEqual(h.calls.map(call => call[0]), []);
});

test("bounds completion persistence and leaves uncertain successful sends for lease reconciliation", async () => {
  const h = harness();
  let signal;
  h.deps.repository.finish = async args => {
    signal = args.signal;
    return new Promise(() => {});
  };
  await assert.rejects(
    () => runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000, repositoryTimeoutMs: 5 }, h.deps),
    error => error.message === "repository_completion_timeout",
  );
  assert.equal(signal.aborted, true);
  assert.equal(h.calls.some(call => call[0] === "fail"), false);
});

test("bounds retry-failure persistence and does not report a scheduled retry without confirmation", async () => {
  const h = harness({ sendError: Object.assign(new Error("temporary"), { retryable: true }) });
  let signal;
  h.deps.repository.fail = async args => {
    signal = args.signal;
    return new Promise(() => {});
  };
  await assert.rejects(
    () => runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000, repositoryTimeoutMs: 5 }, h.deps),
    error => error.message === "repository_failure_persistence_timeout",
  );
  assert.equal(signal.aborted, true);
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

test("classifies retryable HTTP responses without marking delivery complete", async () => {
  for (const status of [408, 425, 429, 500, 503]) {
    const h = harness({ response: { status } });
    const result = await runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps);
    assert.equal(result.state, "retry_wait", String(status));
    assert.equal(h.calls.some(x => x[0] === "finish"), false);
    assert.equal(h.calls.find(x => x[0] === "fail")[1].reasonCode, "provider_retryable_failure");
  }
});

test("classifies permanent HTTP responses as dead-letter outcomes", async () => {
  for (const status of [301, 302, 400, 401, 403, 404, 422]) {
    const h = harness({ response: { status } });
    const result = await runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps);
    assert.equal(result.state, "dead_letter", String(status));
    assert.equal(h.calls.some(x => x[0] === "finish"), false);
  }
});

test("does not turn successful remote delivery into a retry when completion persistence fails", async () => {
  const h = harness();
  h.deps.repository.finish = async args => {
    h.calls.push(["finish", args]);
    throw new Error("database_unavailable");
  };
  await assert.rejects(() => runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps), /database_unavailable/);
  assert.equal(h.calls.some(x => x[0] === "fail"), false);
});

test("rejects malformed transport response without completing delivery", async () => {
  const h = harness({ response: { status: 700 } });
  const result = await runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps);
  assert.equal(result.state, "dead_letter");
  assert.equal(h.calls.some(x => x[0] === "finish"), false);
});

test("rejects payloads above the one-megabyte byte limit before provider dispatch", async () => {
  for (const payload of [
    Buffer.alloc(1_048_577),
    new Uint8Array(1_048_577),
    "é".repeat(524_289),
  ]) {
    const h = harness({ payload });
    const result = await runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps);
    assert.equal(result.delivered, false);
    assert.equal(result.state, "dead_letter");
    assert.equal(h.calls.some(call => call[0] === "send"), false);
    assert.equal(h.calls.find(call => call[0] === "fail")[1].reasonCode, "provider_permanent_failure");
  }
});

test("accepts payloads at the one-megabyte byte limit", async () => {
  const h = harness({ payload: Buffer.alloc(1_048_576) });
  const result = await runDeveloperWebhookDeliveryOnce({ nowSeconds: 1000 }, h.deps);
  assert.equal(result.delivered, true);
  assert.equal(h.calls.some(call => call[0] === "send"), true);
});
