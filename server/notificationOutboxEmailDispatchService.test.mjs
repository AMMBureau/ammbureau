import test from "node:test";
import assert from "node:assert/strict";
import { dispatchNotificationOutboxEmail } from "./notificationOutboxEmailDispatchService.mjs";

const input = {
  tenantScope: { tenantId: "0123456789abcdef01234567" },
  workerId: "worker-1",
  recordId: "111111111111111111111111",
  expectedVersion: 4,
  claimAt: "2026-12-29T12:00:00.000Z",
  finishAt: "2026-12-29T12:00:02.000Z",
};
const message = {
  recipient: "member@example.org",
  subject: "AMMB notification",
  text: "A notification is available in your account.",
  idempotencyKey: "notification:record-1",
};

function harness({ send = async () => true, complete = true, load = async () => message } = {}) {
  const calls = [];
  return {
    calls,
    deps: {
      providerSupportsIdempotency: true,
      async transition(command) {
        calls.push({ kind: "transition", command });
        if (command.command === "claim") return { emailStatus: "processing", version: 5 };
        if (command.command === "fail") return { emailStatus: "failed", version: 6 };
        if (!complete) throw new Error("completion unavailable");
        return { emailStatus: "sent", version: 6 };
      },
      loadEmailMessage: async (args, options) => { calls.push({ kind: "load", args }); return load(args, options); },
      sendEmail: async (payload, options) => { calls.push({ kind: "send", payload }); return send(payload, options); },
    },
  };
}


test("propagates caller cancellation into the claim transaction before any message or provider work", async () => {
  const controller = new AbortController();
  let claimSignal;
  let loaded = false;
  let sent = false;
  const { deps, calls } = harness({
    load: async () => { loaded = true; return message; },
    send: async () => { sent = true; return true; },
  });
  deps.transition = async command => {
    calls.push({ kind: "transition", command });
    if (command.command === "claim") {
      claimSignal = command.signal;
      controller.abort();
      throw controller.signal.reason;
    }
    return { emailStatus: "failed", version: 6 };
  };
  await assert.rejects(
    () => dispatchNotificationOutboxEmail({ ...input, signal: controller.signal }, deps),
    error => error?.name === "AbortError",
  );
  assert.equal(claimSignal, controller.signal);
  assert.equal(claimSignal.aborted, true);
  assert.equal(loaded, false);
  assert.equal(sent, false);
  assert.equal(calls.length, 1);
});

test("provider delivery deadline aborts the adapter and records a retryable failure", async () => {
  let aborted = false;
  const { deps, calls } = harness({
    send: async (_payload, { signal }) => new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => { aborted = true; reject(new Error("provider aborted")); }, { once: true });
    }),
  });
  const result = await dispatchNotificationOutboxEmail({ ...input, operationTimeoutMs: 10 }, deps);
  assert.deepEqual(result, { delivered: false, retryScheduled: true });
  assert.equal(aborted, true);
  assert.equal(calls[3].command.command, "fail");
  assert.equal(calls[3].command.errorCode, "PROVIDER_DELIVERY_FAILED");
});

test("message-load deadline aborts the loader and never calls the provider", async () => {
  let aborted = false;
  let sent = false;
  const { deps, calls } = harness({
    load: async (_args, { signal }) => new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => { aborted = true; reject(new Error("load aborted")); }, { once: true });
    }),
    send: async () => { sent = true; return true; },
  });
  const result = await dispatchNotificationOutboxEmail({ ...input, operationTimeoutMs: 10 }, deps);
  assert.deepEqual(result, { delivered: false, retryScheduled: true });
  assert.equal(aborted, true);
  assert.equal(sent, false);
  assert.equal(calls[2].command.command, "fail");
});

test("rejects invalid operation deadlines before claiming an outbox record", async () => {
  const { deps, calls } = harness();
  await assert.rejects(
    () => dispatchNotificationOutboxEmail({ ...input, operationTimeoutMs: 30_001 }, deps),
    /OUTBOX_DISPATCH_TIMEOUT_INVALID/,
  );
  assert.deepEqual(calls, []);
});

test("claims, sends with immutable idempotency key and completes", async () => {
  const { deps, calls } = harness();
  const result = await dispatchNotificationOutboxEmail(input, deps);
  assert.deepEqual(result, { delivered: true, retryScheduled: false });
  assert.equal(calls[0].command.command, "claim");
  assert.equal(calls[1].kind, "load");
  assert.equal(calls[2].payload.idempotencyKey, message.idempotencyKey);
  assert.equal(calls[3].command.command, "complete");
  assert.equal(calls[3].command.expectedVersion, 5);
  assert.equal(calls[3].command.leaseToken, calls[0].command.leaseToken);
});

test("provider failure records a sanitized retry transition", async () => {
  const { deps, calls } = harness({ send: async () => { throw new Error("secret provider response"); } });
  const result = await dispatchNotificationOutboxEmail(input, deps);
  assert.deepEqual(result, { delivered: false, retryScheduled: true });
  assert.equal(calls[3].command.command, "fail");
  assert.equal(calls[3].command.errorCode, "PROVIDER_DELIVERY_FAILED");
  assert.ok(!JSON.stringify(calls).includes("secret provider response"));
});

test("successful provider send with failed completion returns reconciliation error", async () => {
  const { deps } = harness({ complete: false });
  await assert.rejects(
    () => dispatchNotificationOutboxEmail(input, deps),
    /OUTBOX_DELIVERY_COMPLETION_PENDING_PROVIDER_IDEMPOTENCY_REQUIRED/,
  );
});

test("refuses providers without explicit idempotency support before claiming", async () => {
  const { deps, calls } = harness();
  deps.providerSupportsIdempotency = false;
  await assert.rejects(() => dispatchNotificationOutboxEmail(input, deps), /ARGUMENTS_INVALID/);
  assert.deepEqual(calls, []);
});

test("rejects malformed email message without invoking provider", async () => {
  let sent = false;
  const { deps } = harness({
    load: async () => ({ ...message, recipient: "not-an-email" }),
    send: async () => { sent = true; return true; },
  });
  const result = await dispatchNotificationOutboxEmail(input, deps);
  assert.deepEqual(result, { delivered: false, retryScheduled: true });
  assert.equal(sent, false);
});

test("rejects hostile accessor message data and records failure without executing getter", async () => {
  let getterCalled = false;
  const hostile = Object.defineProperties({}, {
    recipient: { enumerable: true, get() { getterCalled = true; throw new Error("getter"); } },
    subject: { enumerable: true, value: "Subject" },
    text: { enumerable: true, value: "Text" },
    idempotencyKey: { enumerable: true, value: message.idempotencyKey },
  });
  const { deps } = harness({ load: async () => hostile });
  const result = await dispatchNotificationOutboxEmail(input, deps);
  assert.deepEqual(result, { delivered: false, retryScheduled: true });
  assert.equal(getterCalled, false);
});

test("rejects an accessor on the idempotency key without executing it", async () => {
  let getterCalled = false;
  const hostile = Object.defineProperties({}, {
    recipient: { enumerable: true, value: message.recipient },
    subject: { enumerable: true, value: message.subject },
    text: { enumerable: true, value: message.text },
    idempotencyKey: { enumerable: true, get() { getterCalled = true; throw new Error("getter"); } },
  });
  const { deps } = harness({ load: async () => hostile });
  const result = await dispatchNotificationOutboxEmail(input, deps);
  assert.deepEqual(result, { delivered: false, retryScheduled: true });
  assert.equal(getterCalled, false);
});


test("rejects a pre-aborted caller signal before claiming an outbox record", async () => {
  const { deps, calls } = harness();
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    () => dispatchNotificationOutboxEmail({ ...input, signal: controller.signal }, deps),
    error => error?.name === "AbortError",
  );
  assert.deepEqual(calls, []);
});

test("caller cancellation aborts message loading and releases the claimed lease as failed", async () => {
  const controller = new AbortController();
  let receivedSignal;
  const { deps, calls } = harness({
    load: async (_args, options) => {
      receivedSignal = options.signal;
      return new Promise((resolve, reject) => {
        options.signal.addEventListener("abort", () => reject(options.signal.reason), { once: true });
        controller.abort();
      });
    },
  });
  const result = await dispatchNotificationOutboxEmail({ ...input, signal: controller.signal }, deps);
  assert.deepEqual(result, { delivered: false, retryScheduled: true });
  assert.equal(receivedSignal.aborted, true);
  assert.equal(calls.some(call => call.kind === "send"), false);
  assert.equal(calls.at(-1).command.command, "fail");
});

test("caller cancellation during provider send aborts transport and records failure", async () => {
  const controller = new AbortController();
  let receivedSignal;
  const { deps, calls } = harness({
    send: async (_payload, options) => {
      receivedSignal = options.signal;
      return new Promise((resolve, reject) => {
        options.signal.addEventListener("abort", () => reject(options.signal.reason), { once: true });
        controller.abort();
      });
    },
  });
  const result = await dispatchNotificationOutboxEmail({ ...input, signal: controller.signal }, deps);
  assert.deepEqual(result, { delivered: false, retryScheduled: true });
  assert.equal(receivedSignal.aborted, true);
  assert.equal(calls.at(-1).command.command, "fail");
});

test("rejects malformed caller cancellation signals before claiming", async () => {
  const { deps, calls } = harness();
  await assert.rejects(
    () => dispatchNotificationOutboxEmail({ ...input, signal: {} }, deps),
    /OUTBOX_DISPATCH_ARGUMENTS_INVALID/,
  );
  assert.deepEqual(calls, []);
});
