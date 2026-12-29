const STATES = new Set(["queued", "processing", "retry_wait", "delivered", "dead_letter", "cancelled"]);
const OUTCOMES = new Set(["claim", "success", "retryable_failure", "permanent_failure", "lease_expired", "cancel"]);
const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const MAX_ATTEMPTS = 12;
const LEASE_SECONDS = 60;
const BASE_BACKOFF_SECONDS = 30;
const MAX_BACKOFF_SECONDS = 3600;

function snapshot(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    const allowed = ["tenantId", "deliveryId", "state", "attemptCount", "maxAttempts", "nowSeconds", "leaseUntilSeconds", "nextAttemptAtSeconds", "outcome"];
    if (keys.some(k => typeof k !== "string" || !allowed.includes(k))) throw new Error();
    const out = Object.create(null);
    for (const key of keys) {
      const d = Object.getOwnPropertyDescriptor(value, key);
      if (!d || !Object.hasOwn(d, "value") || !d.enumerable) throw new Error();
      out[key] = d.value;
    }
    return out;
  } catch {
    throw new TypeError("WEBHOOK_DELIVERY_LIFECYCLE_INPUT_INVALID");
  }
}

/** Pure lease/retry state transition. Persistence must use atomic state+lease CAS. */
export function evaluateDeveloperWebhookDeliveryTransition(input) {
  const a = snapshot(input);
  if (typeof a.tenantId !== "string" || !ID.test(a.tenantId) ||
      typeof a.deliveryId !== "string" || !ID.test(a.deliveryId) ||
      !STATES.has(a.state) || !OUTCOMES.has(a.outcome) ||
      !Number.isSafeInteger(a.nowSeconds) || a.nowSeconds < 0 ||
      !Number.isSafeInteger(a.attemptCount) || a.attemptCount < 0 ||
      !Number.isSafeInteger(a.maxAttempts) || a.maxAttempts < 1 || a.maxAttempts > MAX_ATTEMPTS ||
      a.attemptCount > a.maxAttempts ||
      (a.leaseUntilSeconds !== null && (!Number.isSafeInteger(a.leaseUntilSeconds) || a.leaseUntilSeconds < 0)) ||
      (a.nextAttemptAtSeconds !== null && (!Number.isSafeInteger(a.nextAttemptAtSeconds) || a.nextAttemptAtSeconds < 0))) {
    throw new TypeError("WEBHOOK_DELIVERY_LIFECYCLE_INPUT_INVALID");
  }
  const deny = reason => Object.freeze({ accepted: false, reason, nextState: a.state, persistenceMustBeAtomic: true });
  const terminal = ["delivered", "dead_letter", "cancelled"].includes(a.state);
  if (terminal) return deny("terminal_state");
  if (a.outcome === "cancel") {
    if (a.state === "processing" && a.leaseUntilSeconds > a.nowSeconds) return deny("active_lease");
    return Object.freeze({ accepted: true, nextState: "cancelled", attemptCount: a.attemptCount, persistenceMustBeAtomic: true });
  }
  if (a.outcome === "claim") {
    const reclaimExpiredLease = a.state === "processing" &&
      a.leaseUntilSeconds !== null && a.leaseUntilSeconds <= a.nowSeconds;
    if (!["queued", "retry_wait"].includes(a.state) && !reclaimExpiredLease) {
      return deny(a.state === "processing" ? "active_lease" : "not_claimable_state");
    }
    if (["queued", "retry_wait"].includes(a.state) &&
        a.nextAttemptAtSeconds !== null && a.nextAttemptAtSeconds > a.nowSeconds) return deny("retry_not_due");
    if (a.attemptCount >= a.maxAttempts) {
      return Object.freeze({ accepted: true, nextState: "dead_letter", attemptCount: a.attemptCount, reason: "attempt_limit_reached", persistenceMustBeAtomic: true });
    }
    return Object.freeze({
      accepted: true, nextState: "processing", attemptCount: a.attemptCount + 1,
      leaseUntilSeconds: a.nowSeconds + LEASE_SECONDS,
      idempotencyKey: a.tenantId + ":" + a.deliveryId,
      persistenceMustBeAtomic: true, externalDispatchAllowedOnlyAfterLeaseCommit: true,
    });
  }
  if (a.state !== "processing") return deny("not_processing");
  if (a.leaseUntilSeconds === null || a.leaseUntilSeconds <= a.nowSeconds) return deny("lease_not_active");
  if (a.outcome === "success") {
    return Object.freeze({ accepted: true, nextState: "delivered", attemptCount: a.attemptCount, deliveredAtSeconds: a.nowSeconds, persistenceMustBeAtomic: true });
  }
  if (a.outcome === "lease_expired") return deny("lease_expiry_requires_reclaim");
  const dead = a.outcome === "permanent_failure" || a.attemptCount >= a.maxAttempts;
  if (dead) {
    return Object.freeze({
      accepted: true, nextState: "dead_letter", attemptCount: a.attemptCount,
      reason: a.outcome === "permanent_failure" ? "permanent_failure" : "attempt_limit_reached",
      persistenceMustBeAtomic: true,
    });
  }
  const backoff = Math.min(MAX_BACKOFF_SECONDS, BASE_BACKOFF_SECONDS * (2 ** Math.max(0, a.attemptCount - 1)));
  return Object.freeze({
    accepted: true, nextState: "retry_wait", attemptCount: a.attemptCount,
    nextAttemptAtSeconds: a.nowSeconds + backoff,
    retryDelaySeconds: backoff,
    persistenceMustBeAtomic: true,
  });
}

export function getDeveloperWebhookDeliveryLifecyclePolicy() {
  return Object.freeze({
    maxAttempts: MAX_ATTEMPTS,
    leaseSeconds: LEASE_SECONDS,
    baseBackoffSeconds: BASE_BACKOFF_SECONDS,
    maxBackoffSeconds: MAX_BACKOFF_SECONDS,
    terminalStates: Object.freeze(["delivered", "dead_letter", "cancelled"]),
    atomicLeaseAndStateCompareAndSwapRequired: true,
    tenantScopedIdempotencyRequired: true,
    duplicateWorkerExecutionMustBeSafe: true,
    externalDispatchBeforeLeaseCommitAllowed: false,
  });
}
