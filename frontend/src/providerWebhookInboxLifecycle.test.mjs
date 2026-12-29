import test from "node:test";
import assert from "node:assert/strict";
import { receiveProviderWebhook, transitionProviderWebhook, isWebhookTerminal } from "./providerWebhookInboxLifecycle.mjs";
const ctx = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1", signatureVerified: true, providerAllowed: true, tenantProviderBindingVerified: true };
const worker = { id: "worker-1", tenantId: "tenant-1", role: "integration-worker" };
const input = () => ({ provider: "payment-provider", providerEventId: "evt-1", tenantId: "tenant-1", eventType: "invoice.paid", payloadHash: "sha256:abc", idempotencyKey: "idem-1" });
const receive = (extra = {}) => receiveProviderWebhook(input(), { ...ctx, ...extra });
const step = (record, type, fields = {}, extra = {}) => transitionProviderWebhook(record, { type, ...fields }, worker, { ...ctx, ...extra });
test("webhook intake requires verified signature, provider and tenant binding", () => {
  assert.equal(receive().status, "queued");
  assert.throws(() => receive({ signatureVerified: false }), /SIGNATURE_NOT_VERIFIED/);
  assert.throws(() => receive({ providerAllowed: false }), /PROVIDER_NOT_ALLOWED/);
  assert.throws(() => receive({ tenantProviderBindingVerified: false }), /TENANT_BINDING_NOT_VERIFIED/);
  assert.throws(() => receive({ duplicateEvent: true }), /DUPLICATE_PROVIDER_EVENT/);
});
test("webhook lease processing, completion and audit lineage", () => {
  const queued = receive();
  const claimed = step(queued, "claim", { leaseId: "lease-1", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, { maxAttempts: 3 });
  const done = step(claimed, "complete", { domainReceiptRef: "receipt-1" }, { leaseId: "lease-1" });
  assert.equal(done.status, "processed");
  assert.equal(done.attempts, 1);
  assert.equal(isWebhookTerminal(done.status), true);
});
test("failed delivery retries only after backoff and dead letters after attempts", () => {
  const queued = receive();
  const claimed = step(queued, "claim", { leaseId: "lease-1", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, { maxAttempts: 2 });
  const retryable = step(claimed, "retry", { failureCode: "PROVIDER_TIMEOUT", nextAttemptAt: "2026-12-20T12:02:00.000Z" }, { leaseId: "lease-1", maxAttempts: 2 });
  assert.throws(() => step(retryable, "claim", { leaseId: "lease-2", leaseExpiresAt: "2026-12-20T12:06:00.000Z" }, { maxAttempts: 2 }), /RETRY_NOT_DUE/);
  const second = step(retryable, "claim", { leaseId: "lease-2", leaseExpiresAt: "2026-12-20T12:06:00.000Z" }, { now: "2026-12-20T12:02:00.000Z", maxAttempts: 2 });
  assert.equal(second.attempts, 2);
  assert.throws(() => step(second, "retry", { failureCode: "TIMEOUT", nextAttemptAt: "2026-12-20T12:03:00.000Z" }, { now: "2026-12-20T12:02:00.000Z", leaseId: "lease-2", maxAttempts: 2 }), /ATTEMPTS_EXHAUSTED/);
  const dead = step(second, "dead-letter", { reasonCode: "RETRIES_EXHAUSTED" }, { now: "2026-12-20T12:02:00.000Z", leaseId: "lease-2" });
  assert.equal(dead.status, "dead_letter");
});
test("tenant scope and audit are mandatory", () => {
  const queued = receive();
  assert.throws(() => transitionProviderWebhook(queued, { type: "claim", leaseId: "l", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, { ...worker, tenantId: "tenant-2" }, { ...ctx, maxAttempts: 3 }), /TENANT_SCOPE_MISMATCH/);
  assert.throws(() => transitionProviderWebhook(queued, { type: "dead-letter", reasonCode: "INVALID" }, worker, { now: ctx.now }), /INVALID_AUDIT_EVENT_ID/);
});

test("webhook intake and transitions reject inherited/accessor records without invoking getters", () => {
  let getterCalls = 0;
  const accessorInput = Object.defineProperty(input(), "tenantId", { enumerable: true, get() { getterCalls += 1; return "tenant-1"; } });
  assert.throws(() => receiveProviderWebhook(accessorInput, ctx), /ACCESSOR_WEBHOOK_REJECTED/);
  assert.equal(getterCalls, 0);
  const inheritedActor = Object.create(worker);
  const queued = receive();
  assert.throws(() => transitionProviderWebhook(queued, { type: "dead-letter", reasonCode: "INVALID" }, inheritedActor, ctx), /INVALID_ACTOR_RECORD/);
  const accessorContext = Object.defineProperty({ ...ctx }, "auditEventId", { enumerable: true, get() { getterCalls += 1; return "audit-2"; } });
  assert.throws(() => transitionProviderWebhook(queued, { type: "dead-letter", reasonCode: "INVALID" }, worker, accessorContext), /ACCESSOR_CONTEXT_REJECTED/);
  assert.equal(getterCalls, 0);
});

test("webhook timestamps reject coercible objects and boxed strings without invoking conversion hooks", () => {
  let coercions = 0;
  const hostile = Object.defineProperty({}, "toString", {
    enumerable: true,
    get() { coercions += 1; return () => { coercions += 1; return "2026-12-20T12:00:00.000Z"; }; },
  });
  assert.throws(() => receiveProviderWebhook(input(), { ...ctx, now: hostile }), /INVALID_NOW/);
  assert.throws(() => receiveProviderWebhook(input(), { ...ctx, now: new String(ctx.now) }), /INVALID_NOW/);

  const queued = receive();
  assert.throws(() => step({ ...queued, nextAttemptAt: hostile }, "claim", {
    leaseId: "lease-hostile", leaseExpiresAt: "2026-12-20T12:05:00.000Z",
  }, { maxAttempts: 3 }), /INVALID_NEXT_ATTEMPT_AT/);
  assert.throws(() => step(queued, "claim", {
    leaseId: "lease-boxed", leaseExpiresAt: new String("2026-12-20T12:05:00.000Z"),
  }, { maxAttempts: 3 }), /INVALID_LEASE_EXPIRES_AT/);

  const claimed = step(queued, "claim", {
    leaseId: "lease-1", leaseExpiresAt: "2026-12-20T12:05:00.000Z",
  }, { maxAttempts: 3 });
  const malformedLease = { ...claimed, lease: { ...claimed.lease, expiresAt: hostile } };
  assert.throws(() => step(malformedLease, "complete", { domainReceiptRef: "receipt-1" }, { leaseId: "lease-1" }), /INVALID_LEASE_EXPIRES_AT/);
  assert.throws(() => step(claimed, "retry", {
    failureCode: "TIMEOUT", nextAttemptAt: hostile,
  }, { leaseId: "lease-1", maxAttempts: 3 }), /INVALID_NEXT_ATTEMPT_AT/);
  assert.equal(coercions, 0);
});


test("webhook lifecycle rejects accessor-backed nested leases before reading lease fields", () => {
  let calls = 0;
  const queued = receive();
  const claimed = step(queued, "claim", { leaseId: "lease-1", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, { maxAttempts: 3 });
  const hostileLease = Object.defineProperty({ id: "lease-1", workerId: worker.id }, "expiresAt", {
    enumerable: true, get() { calls += 1; return "2026-12-20T12:05:00.000Z"; },
  });
  assert.throws(() => step({ ...claimed, lease: hostileLease }, "complete", { domainReceiptRef: "receipt-1" }, { leaseId: "lease-1" }), /ACCESSOR_WEBHOOK_LEASE_REJECTED/);
  assert.equal(calls, 0);
});

test("webhook lifecycle requires canonical UTC timestamps for intake and transitions", () => {
  for (const now of ["2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "December 20, 2026"]) {
    assert.throws(() => receive({ now }), /INVALID_NOW/);
  }
  const queued = receive();
  for (const nextAttemptAt of ["2026-12-20T12:02:00Z", "2026-12-20T12:02:00+00:00", "December 20, 2026"]) {
    assert.throws(() => step({ ...queued, nextAttemptAt }, "claim", { leaseId: "lease-1", leaseExpiresAt: "2026-12-20T12:05:00.000Z" }, { maxAttempts: 3 }), /INVALID_NEXT_ATTEMPT_AT/);
  }
  assert.throws(() => step(queued, "claim", { leaseId: "lease-1", leaseExpiresAt: "2026-12-20T12:05:00Z" }, { maxAttempts: 3 }), /INVALID_LEASE_EXPIRES_AT/);
});


test("webhook inbox snapshots Proxy records, commands, actors, contexts and nested leases", () => {
  let getCalls = 0;
  const hostile = (value) => new Proxy(value, {
    get(target, property, receiver) {
      getCalls += 1;
      return Reflect.get(target, property, receiver);
    },
  });

  const received = receiveProviderWebhook(hostile(input()), hostile({ ...ctx }));
  assert.equal(received.status, "queued");

  const queued = receive();
  const claimed = step(queued, "claim", {
    leaseId: "lease-1",
    leaseExpiresAt: "2026-12-20T12:05:00.000Z",
  }, { maxAttempts: 3 });
  const record = hostile({ ...claimed, lease: hostile({ ...claimed.lease }) });
  const completed = transitionProviderWebhook(
    record,
    hostile({ type: "complete", domainReceiptRef: "receipt-proxy-safe" }),
    hostile({ ...worker }),
    hostile({ ...ctx, leaseId: "lease-1" }),
  );
  assert.equal(completed.status, "processed");
  assert.equal(completed.domainReceiptRef, "receipt-proxy-safe");
  assert.equal(completed.lease, null);
  assert.equal(getCalls, 0);
});

test("webhook inbox rejects revoked record and nested lease proxies with stable errors", () => {
  const revokedRecord = Proxy.revocable(receive(), {});
  revokedRecord.revoke();
  assert.throws(
    () => transitionProviderWebhook(
      revokedRecord.proxy,
      { type: "dead-letter", reasonCode: "INVALID" },
      worker,
      ctx,
    ),
    /INVALID_WEBHOOK_RECORD_RECORD/,
  );

  const queued = receive();
  const claimed = step(queued, "claim", {
    leaseId: "lease-1",
    leaseExpiresAt: "2026-12-20T12:05:00.000Z",
  }, { maxAttempts: 3 });
  const revokedLease = Proxy.revocable({ ...claimed.lease }, {});
  revokedLease.revoke();
  assert.throws(
    () => transitionProviderWebhook(
      { ...claimed, lease: revokedLease.proxy },
      { type: "complete", domainReceiptRef: "receipt-1" },
      worker,
      { ...ctx, leaseId: "lease-1" },
    ),
    /INVALID_WEBHOOK_LEASE_RECORD/,
  );
});


test("expired processing leases cannot retry or dead-letter a provider webhook", () => {
  const queued = receive();
  const claimed = step(queued, "claim", {
    leaseId: "lease-expired",
    leaseExpiresAt: "2026-12-20T12:05:00.000Z",
  }, { maxAttempts: 3 });
  const expired = {
    ...claimed,
    lease: { ...claimed.lease, expiresAt: "2026-12-20T11:59:00.000Z" },
  };

  assert.throws(() => step(expired, "retry", {
    failureCode: "PROVIDER_TIMEOUT",
    nextAttemptAt: "2026-12-20T12:02:00.000Z",
  }, { leaseId: "lease-expired", maxAttempts: 3 }), /WEBHOOK_LEASE_INVALID/);

  assert.throws(() => step(expired, "dead-letter", {
    reasonCode: "RETRIES_EXHAUSTED",
  }, { leaseId: "lease-expired", maxAttempts: 3 }), /WEBHOOK_LEASE_INVALID/);
});


test("webhook intake and every worker transition require explicit caller time", () => {
  assert.throws(
    () => receiveProviderWebhook(input(), { ...ctx, now: undefined }),
    /WEBHOOK_NOW_REQUIRED/,
  );
  const queued = receive();
  assert.throws(
    () => transitionProviderWebhook(
      queued, { type: "dead-letter", reasonCode: "OPERATOR_REVIEW" }, worker,
      { auditEventId: "audit-1" },
    ),
    /WEBHOOK_NOW_REQUIRED/,
  );
  const claimed = step(queued, "claim", {
    leaseId: "lease-1", leaseExpiresAt: "2026-12-20T12:05:00.000Z",
  }, { maxAttempts: 3 });
  assert.throws(
    () => transitionProviderWebhook(
      claimed, { type: "complete", domainReceiptRef: "receipt-1" }, worker,
      { auditEventId: "audit-1", leaseId: "lease-1" },
    ),
    /WEBHOOK_NOW_REQUIRED/,
  );
  const first = receive({ now: "2026-12-20T12:00:00.000Z" });
  const second = receive({ now: new Date("2026-12-20T12:00:00.000Z").toISOString() });
  assert.deepEqual(first, second);
});


test("webhook worker transitions require a non-empty immutable worker identity", () => {
  const queued = receive();
  for (const id of [undefined, "", "   ", 42]) {
    const actor = { tenantId: "tenant-1", role: "integration-worker" };
    if (id !== undefined) actor.id = id;
    assert.throws(
      () => transitionProviderWebhook(
        queued,
        { type: "claim", leaseId: "lease-invalid-worker", leaseExpiresAt: "2026-12-20T12:05:00.000Z" },
        actor,
        { ...ctx, maxAttempts: 3 },
      ),
      /INVALID_ACTOR_ID/,
    );
  }
});


test("webhook inbox rejects malformed persisted attempt counters without coercion", () => {
  const queued = receive();
  const invalidAttempts = [-1, 0.5, "0", "2", null, undefined, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1, {}];
  for (const attempts of invalidAttempts) {
    assert.throws(
      () => step({ ...queued, attempts }, "claim", {
        leaseId: "lease-invalid-attempts",
        leaseExpiresAt: "2026-12-20T12:05:00.000Z",
      }, { maxAttempts: 3 }),
      /INVALID_WEBHOOK_ATTEMPTS/,
      String(attempts),
    );
  }
});

test("webhook inbox requires a positive safe-integer retry limit", () => {
  const queued = receive();
  for (const maxAttempts of [0, -1, 0.5, "3", Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1, null]) {
    assert.throws(
      () => step(queued, "claim", {
        leaseId: "lease-invalid-limit",
        leaseExpiresAt: "2026-12-20T12:05:00.000Z",
      }, { maxAttempts }),
      /INVALID_WEBHOOK_MAX_ATTEMPTS/,
      String(maxAttempts),
    );
  }
});

test("webhook attempt accounting cannot be bypassed with coercible or fractional counters", () => {
  const queued = receive();
  const first = step(queued, "claim", {
    leaseId: "lease-first",
    leaseExpiresAt: "2026-12-20T12:05:00.000Z",
  }, { maxAttempts: 1 });
  assert.equal(first.attempts, 1);
  assert.throws(() => step(first, "retry", {
    failureCode: "TIMEOUT",
    nextAttemptAt: "2026-12-20T12:02:00.000Z",
  }, { leaseId: "lease-first", maxAttempts: 1 }), /WEBHOOK_ATTEMPTS_EXHAUSTED/);
  assert.throws(() => step({ ...queued, attempts: "0" }, "claim", {
    leaseId: "lease-coerced",
    leaseExpiresAt: "2026-12-20T12:05:00.000Z",
  }, { maxAttempts: 1 }), /INVALID_WEBHOOK_ATTEMPTS/);
});


test("expired processing leases can be reclaimed with a new lease and bounded attempt count", () => {
  const queued = receive();
  const first = step(queued, "claim", {
    leaseId: "lease-first",
    leaseExpiresAt: "2026-12-20T12:05:00.000Z",
  }, { maxAttempts: 3 });
  const expired = {
    ...first,
    lease: { ...first.lease, expiresAt: "2026-12-20T11:59:00.000Z" },
  };
  assert.throws(() => step(expired, "claim", {
    leaseId: "lease-too-early",
    leaseExpiresAt: "2026-12-20T12:06:00.000Z",
  }, { maxAttempts: 3, now: "2026-12-20T11:58:00.000Z" }), /WEBHOOK_LEASE_NOT_EXPIRED/);
  assert.throws(() => step(expired, "claim", {
    leaseId: "lease-first",
    leaseExpiresAt: "2026-12-20T12:06:00.000Z",
  }, { maxAttempts: 3, now: "2026-12-20T12:00:00.000Z" }), /WEBHOOK_LEASE_ID_REUSE/);

  const reclaimed = step(expired, "claim", {
    leaseId: "lease-second",
    leaseExpiresAt: "2026-12-20T12:06:00.000Z",
  }, { maxAttempts: 3, now: "2026-12-20T12:00:00.000Z" });
  assert.equal(reclaimed.status, "processing");
  assert.equal(reclaimed.attempts, 2);
  assert.deepEqual(reclaimed.lease, {
    id: "lease-second", workerId: worker.id, expiresAt: "2026-12-20T12:06:00.000Z",
  });
});

test("exhausted expired processing leases can be explicitly dead-lettered", () => {
  const queued = receive();
  const first = step(queued, "claim", {
    leaseId: "lease-first",
    leaseExpiresAt: "2026-12-20T12:05:00.000Z",
  }, { maxAttempts: 1 });
  const expired = {
    ...first,
    lease: { ...first.lease, expiresAt: "2026-12-20T11:59:00.000Z" },
  };
  assert.throws(() => step(expired, "claim", {
    leaseId: "lease-second",
    leaseExpiresAt: "2026-12-20T12:06:00.000Z",
  }, { maxAttempts: 1 }), /WEBHOOK_ATTEMPTS_EXHAUSTED/);
  const dead = step(expired, "dead-letter", {
    reasonCode: "ATTEMPTS_EXHAUSTED",
  }, { maxAttempts: 1 });
  assert.equal(dead.status, "dead_letter");
  assert.equal(dead.attempts, 1);
  assert.equal(dead.lease, null);
});
