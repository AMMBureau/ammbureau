import test from "node:test";
import assert from "node:assert/strict";
import { claimNotification, completeNotification, failNotification } from "./notificationOutboxLifecycle.mjs";

const now = "2026-12-20T12:00:00.000Z";
const queued = () => ({ id: "notification-1", tenantId: "tenant-1", status: "queued", attempts: 0 });
const claim = (record, workerId = "worker-a", time = now, options = {}) => claimNotification(record, workerId, { now: time, ...options });

test("worker claims queued notification with a bounded lease", () => {
  const leased = claim(queued());
  assert.equal(leased.status, "leased");
  assert.equal(leased.leaseOwner, "worker-a");
  assert.equal(leased.attempts, 1);
  assert.equal(leased.leaseUntil, "2026-12-20T12:00:30.000Z");
});
test("active leases prevent double claims; expired leases may be reclaimed", () => {
  const leased = claim(queued());
  assert.throws(() => claim(leased, "worker-b", "2026-12-20T12:00:10.000Z"), /NOTIFICATION_ALREADY_LEASED/);
  const reclaimed = claim(leased, "worker-b", "2026-12-20T12:00:31.000Z");
  assert.equal(reclaimed.leaseOwner, "worker-b");
  assert.equal(reclaimed.attempts, 2);
});
test("only the current unexpired lease owner can complete delivery", () => {
  const leased = claim(queued());
  assert.throws(() => completeNotification(leased, "worker-b", "provider-1", { now }), /LEASE_OWNER_MISMATCH/);
  assert.throws(() => completeNotification(leased, "worker-a", "provider-1", { now: "2026-12-20T12:00:31.000Z" }), /LEASE_EXPIRED/);
  const delivered = completeNotification(leased, "worker-a", "provider-1", { now: "2026-12-20T12:00:05.000Z" });
  assert.equal(delivered.status, "delivered");
  assert.equal(delivered.providerMessageId, "provider-1");
});
test("failures schedule exponential retry and eventually dead-letter", () => {
  const firstLease = claim(queued());
  const failed = failNotification(firstLease, "worker-a", "PROVIDER_TIMEOUT", { now, baseDelayMs: 1000, maxDelayMs: 10000 });
  assert.equal(failed.status, "failed");
  assert.equal(failed.nextAttemptAt, "2026-12-20T12:00:01.000Z");
  assert.throws(() => claim(failed, "worker-b", now), /RETRY_NOT_DUE/);
  const secondLease = claim(failed, "worker-b", "2026-12-20T12:00:02.000Z");
  const dead = failNotification(secondLease, "worker-b", "PROVIDER_REJECTED", { now: "2026-12-20T12:00:03.000Z", maxAttempts: 2 });
  assert.equal(dead.status, "dead");
  assert.equal(dead.nextAttemptAt, null);
  assert.throws(() => claim(dead, "worker-c", "2026-12-20T13:00:00.000Z"), /NOTIFICATION_TERMINAL/);
});
test("invalid lease policy and unknown states fail closed", () => {
  assert.throws(() => claim(queued(), "worker-a", now, { leaseMs: 10 }), /INVALID_WORKER_POLICY/);
  assert.throws(() => claim({ ...queued(), status: "sent" }), /INVALID_NOTIFICATION_STATE/);
  assert.throws(() => claim(queued(), "worker-a", now, { leaseMs: Number.MAX_SAFE_INTEGER }), /INVALID_WORKER_POLICY/);
  assert.throws(() => claim(queued(), "worker-a", now, { maxAttempts: 1.5 }), /INVALID_WORKER_POLICY/);
});
test("outbox lifecycle rejects inherited and accessor-backed records before reading fields", () => {
  let getterCalls = 0;
  const accessorRecord = Object.defineProperty(queued(), "status", { enumerable: true, get() { getterCalls += 1; return "queued"; } });
  assert.throws(() => claim(accessorRecord), /ACCESSOR_NOTIFICATION_REJECTED/);
  assert.equal(getterCalls, 0);
  const inherited = Object.create(queued());
  assert.throws(() => claim(inherited), /INVALID_NOTIFICATION_RECORD/);
  const accessorOptions = Object.defineProperty({}, "now", { enumerable: true, get() { getterCalls += 1; return now; } });
  assert.throws(() => claimNotification(queued(), "worker-a", accessorOptions), /ACCESSOR_OPTIONS_REJECTED/);
  assert.equal(getterCalls, 0);
});
test("outbox timestamps reject coercible objects and boxed strings without invoking getters", () => {
  let getterCalls = 0;
  const hostileTimestamp = {};
  Object.defineProperty(hostileTimestamp, "toString", { enumerable: true, get() { getterCalls += 1; return () => now; } });
  assert.throws(() => claim(queued(), "worker-a", hostileTimestamp), /INVALID_NOW/);
  assert.throws(() => claimNotification(queued(), "worker-a", { now: new String(now) }), /INVALID_NOW/);
  const leased = claim(queued());
  assert.throws(() => completeNotification(leased, "worker-a", "provider-1", { now: hostileTimestamp }), /INVALID_NOW/);
  assert.throws(() => failNotification(leased, "worker-a", "TIMEOUT", { now: hostileTimestamp }), /INVALID_NOW/);
  assert.equal(getterCalls, 0);
});
test("persisted attempts must be safe bounded integers and never silently reset", () => {
  assert.throws(() => claim({ ...queued(), attempts: -1 }), /INVALID_ATTEMPTS/);
  assert.throws(() => claim({ ...queued(), attempts: 1.5 }), /INVALID_ATTEMPTS/);
  assert.throws(() => claim({ ...queued(), attempts: Number.MAX_SAFE_INTEGER }), /INVALID_ATTEMPTS/);
  assert.throws(() => failNotification({ ...queued(), status: "leased", attempts: 1, leaseOwner: "worker-a", leaseUntil: "2026-12-20T12:01:00.000Z" }, "worker-a", "TIMEOUT", { now, maxAttempts: 101 }), /INVALID_RETRY_POLICY/);
});
test("lease and retry timestamps remain within the JavaScript date range", () => {
  assert.throws(() => claim(queued(), "worker-a", "+275760-09-13T00:00:00.000Z"), /INVALID_LEASE_EXPIRY/);
  const leased = { ...queued(), status: "leased", attempts: 1, leaseOwner: "worker-a", leaseUntil: "+275760-09-13T00:00:00.000Z" };
  assert.throws(() => failNotification(leased, "worker-a", "TIMEOUT", { now: "+275760-09-12T23:59:59.999Z", baseDelayMs: 10000, maxDelayMs: 10000 }), /INVALID_RETRY_EXPIRY/);
});


test("outbox rejects valid-but-noncanonical and impossible calendar timestamps", () => {
  for (const value of ["2026-02-30T12:00:00.000Z", "2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "2026-12-20", "December 20, 2026"]) {
    assert.throws(() => claim(queued(), "worker-a", value), /INVALID_NOW/);
  }
  const leased = claim(queued());
  for (const value of ["2026-02-30T12:00:00.000Z", "2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "2026-12-20", "December 20, 2026"]) {
    assert.throws(() => completeNotification(leased, "worker-a", "provider-1", { now: value }), /INVALID_NOW/);
    assert.throws(() => failNotification(leased, "worker-a", "TIMEOUT", { now: value }), /INVALID_NOW/);
  }
});

test("failed notifications require a valid persisted retry deadline before reclaim", () => {
  const failed = failNotification(claim(queued()), "worker-a", "TIMEOUT", { now, baseDelayMs: 1000, maxDelayMs: 1000 });
  for (const nextAttemptAt of [undefined, null, "", "not-a-date", "2026-02-30T12:00:00.000Z", "2026-12-20T12:00:01Z"]) {
    const corrupt = { ...failed, nextAttemptAt };
    assert.throws(() => claim(corrupt, "worker-b", "2026-12-20T12:00:02.000Z"),
      nextAttemptAt === undefined || nextAttemptAt === null ? /INVALID_NEXT_ATTEMPT_AT/ : /INVALID_NEXT_ATTEMPT_AT/);
  }
  assert.equal(claim(failed, "worker-b", "2026-12-20T12:00:02.000Z").status, "leased");
});

test("outbox lifecycle identifiers and provider message fields reject control bytes and oversized values", () => {
  for (const id of [
    "worker" + String.fromCharCode(0) + "-a",
    "worker" + String.fromCharCode(10) + "-a",
    "w".repeat(257),
  ]) {
    assert.throws(() => claim(queued(), id), /INVALID_WORKER_ID/);
  }
  const leased = claim(queued());
  for (const providerMessageId of [
    "provider" + String.fromCharCode(127) + "-1",
    "p".repeat(257),
  ]) {
    assert.throws(() => completeNotification(leased, "worker-a", providerMessageId, {
      now: "2026-12-20T12:00:05.000Z",
    }), /INVALID_PROVIDER_MESSAGE_ID/);
  }
  for (const errorCode of [
    "PROVIDER" + String.fromCharCode(10) + "_TIMEOUT",
    "E".repeat(257),
  ]) {
    assert.throws(() => failNotification(leased, "worker-a", errorCode, { now }), /INVALID_ERROR_CODE/);
  }
});


test("outbox claim, completion and failure require explicit caller time", () => {
  assert.throws(() => claimNotification(queued(), "worker-a", {}), /NOTIFICATION_OUTBOX_NOW_REQUIRED/);
  const leased = claim(queued());
  assert.throws(() => completeNotification(leased, "worker-a", "provider-1", {}), /NOTIFICATION_OUTBOX_NOW_REQUIRED/);
  assert.throws(() => failNotification(leased, "worker-a", "TIMEOUT", {}), /NOTIFICATION_OUTBOX_NOW_REQUIRED/);
  assert.throws(() => claimNotification(queued(), "worker-a", { now: "2026-12-20T12:00:00Z" }), /INVALID_NOW/);
});
