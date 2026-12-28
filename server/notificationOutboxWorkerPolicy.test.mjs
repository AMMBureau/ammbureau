import test from "node:test";
import assert from "node:assert/strict";
import { claimEmailNotification, completeEmailNotification, failEmailNotification } from "./notificationOutboxWorkerPolicy.mjs";

const now = new Date("2026-12-26T12:00:00.000Z");
const base = () => ({ emailStatus: "pending", emailAttempts: 0, emailLeaseToken: null,
  emailLeaseExpiresAt: null, emailSentAt: null, emailErrorCode: null,
  emailLastAttemptAt: null, emailNextAttemptAt: null });

test("claims a pending notification with bounded lease and increments attempts", () => {
  const claimed = claimEmailNotification(base(), "lease-a", { now });
  assert.equal(claimed.emailStatus, "processing");
  assert.equal(claimed.emailAttempts, 1);
  assert.equal(claimed.emailLeaseToken, "lease-a");
  assert.equal(claimed.emailLeaseExpiresAt.toISOString(), "2026-12-26T12:00:30.000Z");
  assert.equal(claimed.emailLastAttemptAt.toISOString(), now.toISOString());
});
test("active leases cannot be claimed, but expired leases can be reclaimed", () => {
  const claimed = claimEmailNotification(base(), "lease-a", { now });
  assert.throws(() => claimEmailNotification(claimed, "lease-b", { now: new Date(now.getTime() + 10_000) }), /ALREADY_LEASED/);
  const reclaimed = claimEmailNotification(claimed, "lease-b", { now: new Date(now.getTime() + 31_000) });
  assert.equal(reclaimed.emailAttempts, 2);
  assert.equal(reclaimed.emailLeaseToken, "lease-b");
});
test("only the current unexpired lease can complete a notification", () => {
  const claimed = claimEmailNotification(base(), "lease-a", { now });
  assert.throws(() => completeEmailNotification(claimed, "lease-b", { now }), /LEASE_MISMATCH/);
  assert.throws(() => completeEmailNotification(claimed, "lease-a", { now: new Date(now.getTime() + 31_000) }), /LEASE_EXPIRED/);
  const sent = completeEmailNotification(claimed, "lease-a", { now: new Date(now.getTime() + 5_000) });
  assert.equal(sent.emailStatus, "sent");
  assert.equal(sent.emailLeaseToken, null);
  assert.equal(sent.emailLeaseExpiresAt, null);
});
test("failures schedule retries and stop at the attempt ceiling", () => {
  const first = claimEmailNotification(base(), "lease-a", { now });
  const failed = failEmailNotification(first, "lease-a", "SMTP_TIMEOUT", { now, baseDelayMs: 1000, maxDelayMs: 5000 });
  assert.equal(failed.emailStatus, "failed");
  assert.equal(failed.emailNextAttemptAt.toISOString(), "2026-12-26T12:00:01.000Z");
  assert.throws(() => claimEmailNotification(failed, "lease-b", { now }), /RETRY_NOT_DUE/);
  const second = claimEmailNotification(failed, "lease-b", { now: new Date(now.getTime() + 2_000), maxAttempts: 2 });
  const terminal = failEmailNotification(second, "lease-b", "SMTP_REJECTED", { now: new Date(now.getTime() + 3_000), maxAttempts: 2 });
  assert.equal(terminal.emailStatus, "failed");
  assert.equal(terminal.emailNextAttemptAt, null);
  assert.throws(() => claimEmailNotification(terminal, "lease-c", { now: new Date(now.getTime() + 60_000), maxAttempts: 2 }), /MAX_ATTEMPTS_REACHED/);
});
test("rejects malformed worker options, tokens and provider error codes", () => {
  assert.throws(() => claimEmailNotification(base(), "lease-a", { now, leaseMs: 1 }), /WORKER_POLICY_INVALID/);
  assert.throws(() => claimEmailNotification(base(), " lease-a", { now }), /LEASE_TOKEN_INVALID/);
  const claimed = claimEmailNotification(base(), "lease-a", { now });
  assert.throws(() => failEmailNotification(claimed, "lease-a", "BAD\nCODE", { now }), /ERROR_CODE_INVALID/);
  assert.throws(() => failEmailNotification(claimed, "lease-a", "x".repeat(81), { now }), /ERROR_CODE_INVALID/);
});

test("rejects retry backoff intervals above the 30-day policy ceiling", () => {
  const claimed = claimEmailNotification(base(), "lease-a", { now });
  assert.throws(
    () => failEmailNotification(claimed, "lease-a", "SMTP_TIMEOUT", {
      now, baseDelayMs: 30 * 24 * 60 * 60 * 1000 + 1,
    }),
    /RETRY_POLICY_INVALID/,
  );
  assert.throws(
    () => failEmailNotification(claimed, "lease-a", "SMTP_TIMEOUT", {
      now, baseDelayMs: 1, maxDelayMs: 30 * 24 * 60 * 60 * 1000 + 1,
    }),
    /RETRY_POLICY_INVALID/,
  );
});

test("worker transitions reject unrelated enumerable accessors without invoking them", () => {
  let getterCalls = 0;
  const record = base();
  Object.defineProperty(record, "providerPayload", {
    enumerable: true,
    get() { getterCalls += 1; return "must-not-be-read"; },
  });
  assert.throws(() => claimEmailNotification(record, "lease-a", { now }), /RECORD_ACCESSOR_INVALID/);
  assert.equal(getterCalls, 0);

  const claimed = claimEmailNotification(base(), "lease-a", { now });
  const withGetter = { ...claimed };
  Object.defineProperty(withGetter, "providerPayload", {
    enumerable: true,
    get() { getterCalls += 1; return "must-not-be-read"; },
  });
  assert.throws(() => completeEmailNotification(withGetter, "lease-a", { now }), /RECORD_ACCESSOR_INVALID/);
  assert.throws(() => failEmailNotification(withGetter, "lease-a", "SMTP_TIMEOUT", { now }), /RECORD_ACCESSOR_INVALID/);
  assert.equal(getterCalls, 0);
});

test("worker transitions reject symbol and non-enumerable record properties", () => {
  const withSymbol = base();
  withSymbol[Symbol("hidden")] = "unsupported";
  assert.throws(() => claimEmailNotification(withSymbol, "lease-a", { now }), /RECORD_INVALID/);

  const withHidden = base();
  Object.defineProperty(withHidden, "hidden", { value: true, enumerable: false });
  assert.throws(() => claimEmailNotification(withHidden, "lease-a", { now }), /RECORD_ACCESSOR_INVALID/);
});

test("worker option Proxy getters are never invoked after descriptor validation", () => {
  let getterCalls = 0;
  const hostileOptions = (values) => new Proxy(values, {
    get() { getterCalls += 1; throw new Error("options get trap invoked"); },
  });
  const claimed = claimEmailNotification(base(), "lease-a", hostileOptions({ now }));
  assert.equal(claimed.emailStatus, "processing");
  assert.equal(claimEmailNotification(base(), "lease-b", hostileOptions({ now })).emailStatus, "processing");
  assert.equal(completeEmailNotification(claimed, "lease-a", hostileOptions({ now })).emailStatus, "sent");
  assert.equal(failEmailNotification(claimed, "lease-a", "SMTP_TIMEOUT", hostileOptions({ now })).emailStatus, "failed");
  assert.equal(getterCalls, 0);
});

test("worker options normalize hostile reflection failures to stable invalid-options errors", () => {
  const hostile = new Proxy({}, { ownKeys() { throw new Error("ownKeys trap"); } });
  assert.throws(() => claimEmailNotification(base(), "lease-a", hostile), /WORKER_OPTIONS_INVALID/);
  const revoked = Proxy.revocable({}, {});
  revoked.revoke();
  assert.throws(() => claimEmailNotification(base(), "lease-a", revoked.proxy), /WORKER_OPTIONS_INVALID/);
});


test("worker transitions reject hostile record Proxy reflection without leaking trap errors", () => {
  const cases = [
    new Proxy(base(), { ownKeys() { throw new Error("ownKeys trap"); } }),
    new Proxy(base(), { getPrototypeOf() { throw new Error("prototype trap"); } }),
    new Proxy(base(), { getOwnPropertyDescriptor() { throw new Error("descriptor trap"); } }),
  ];
  for (const record of cases) {
    assert.throws(
      () => claimEmailNotification(record, "lease-proxy", { now }),
      (error) => error instanceof TypeError && error.message === "NOTIFICATION_OUTBOX_RECORD_INVALID",
    );
  }

  const revoked = Proxy.revocable(base(), {});
  revoked.revoke();
  assert.throws(
    () => claimEmailNotification(revoked.proxy, "lease-revoked", { now }),
    (error) => error instanceof TypeError && error.message === "NOTIFICATION_OUTBOX_RECORD_INVALID",
  );
});


test("worker date validation rejects revoked Date proxies without leaking reflection errors", () => {
  const revokedNow = Proxy.revocable(new Date(now), {});
  revokedNow.revoke();
  assert.throws(
    () => claimEmailNotification(base(), "lease-date", { now: revokedNow.proxy }),
    (error) => error instanceof TypeError && error.message === "NOTIFICATION_OUTBOX_NOW_INVALID",
  );

  const claimed = claimEmailNotification(base(), "lease-date", { now });
  const revokedExpiry = Proxy.revocable(new Date(now.getTime() + 30_000), {});
  revokedExpiry.revoke();
  const hostileLease = { ...claimed, emailLeaseExpiresAt: revokedExpiry.proxy };
  assert.throws(
    () => completeEmailNotification(hostileLease, "lease-date", { now }),
    /NOTIFICATION_OUTBOX_LEASE_EXPIRY_DATE_INVALID/,
  );

  const failed = {
    ...base(),
    emailStatus: "failed",
    emailNextAttemptAt: revokedExpiry.proxy,
  };
  assert.throws(
    () => claimEmailNotification(failed, "lease-retry", { now }),
    /NOTIFICATION_OUTBOX_NEXT_ATTEMPT_DATE_INVALID/,
  );
});


test("all worker transitions require an explicit caller-supplied clock", () => {
  const claimed = claimEmailNotification(base(), "lease-explicit", { now });
  assert.throws(
    () => claimEmailNotification(base(), "lease-missing"),
    /NOTIFICATION_OUTBOX_NOW_REQUIRED/,
  );
  assert.throws(
    () => completeEmailNotification(claimed, "lease-explicit"),
    /NOTIFICATION_OUTBOX_NOW_REQUIRED/,
  );
  assert.throws(
    () => failEmailNotification(claimed, "lease-explicit", "SMTP_TIMEOUT"),
    /NOTIFICATION_OUTBOX_NOW_REQUIRED/,
  );
  // Explicit clocks retain deterministic transition results.
  const first = claimEmailNotification(base(), "lease-fixed", { now });
  const second = claimEmailNotification(base(), "lease-fixed", { now: new Date(now.getTime()) });
  assert.equal(first.emailLeaseExpiresAt.toISOString(), second.emailLeaseExpiresAt.toISOString());
  assert.equal(first.emailLastAttemptAt.toISOString(), second.emailLastAttemptAt.toISOString());
});

test("worker record normalization never inspects hostile thrown reflection values", () => {
  let prototypeReads = 0;
  let propertyReads = 0;
  const hostileThrown = new Proxy(new TypeError("attacker-controlled"), {
    getPrototypeOf() {
      prototypeReads += 1;
      throw new Error("hostile thrown-object prototype trap");
    },
    get() {
      propertyReads += 1;
      throw new Error("hostile thrown-object property trap");
    },
  });
  for (const trap of ["getPrototypeOf", "ownKeys", "getOwnPropertyDescriptor"]) {
    const record = new Proxy(base(), {
      [trap]() { throw hostileThrown; },
    });
    assert.throws(
      () => claimEmailNotification(record, "lease-hostile", { now }),
      (error) => error instanceof TypeError &&
        error.message === "NOTIFICATION_OUTBOX_RECORD_INVALID",
    );
  }
  assert.equal(prototypeReads, 0);
  assert.equal(propertyReads, 0);
});

test("worker record normalization preserves policy-owned validation errors", () => {
  assert.throws(
    () => claimEmailNotification(Object.create({ emailStatus: "pending" }), "lease-inherited", { now }),
    (error) => error instanceof TypeError &&
      error.message === "NOTIFICATION_OUTBOX_RECORD_INVALID",
  );
  const accessor = base();
  Object.defineProperty(accessor, "emailStatus", {
    enumerable: true,
    get() { throw new Error("getter must not execute"); },
  });
  assert.throws(
    () => claimEmailNotification(accessor, "lease-accessor", { now }),
    (error) => error instanceof TypeError &&
      error.message === "NOTIFICATION_OUTBOX_RECORD_ACCESSOR_INVALID",
  );
});
