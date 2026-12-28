import { assertNotificationOutboxLifecycle } from "./notificationOutboxLifecyclePolicy.mjs";

const MAX_LEASE_MS = 86_400_000;
const MAX_ATTEMPTS = 100;
const MAX_RETRY_DELAY_MS = 30 * 24 * 60 * 60 * 1000;

const RECORD_VALIDATION_ERRORS = new WeakSet();

function recordValidationError(message) {
  const error = new TypeError(message);
  RECORD_VALIDATION_ERRORS.add(error);
  return error;
}

function snapshotRecord(record) {
  try {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      throw recordValidationError("NOTIFICATION_OUTBOX_RECORD_INVALID");
    }
    const prototype = Object.getPrototypeOf(record);
    if (prototype !== Object.prototype && prototype !== null) {
      throw recordValidationError("NOTIFICATION_OUTBOX_RECORD_INVALID");
    }
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(record)) {
      if (typeof key !== "string") throw recordValidationError("NOTIFICATION_OUTBOX_RECORD_INVALID");
      const descriptor = Object.getOwnPropertyDescriptor(record, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw recordValidationError("NOTIFICATION_OUTBOX_RECORD_ACCESSOR_INVALID");
      }
      Object.defineProperty(snapshot, key, {
        value: descriptor.value, enumerable: true, writable: true, configurable: true,
      });
    }
    return snapshot;
  } catch (error) {
    if (error && (typeof error === "object" || typeof error === "function") &&
        RECORD_VALIDATION_ERRORS.has(error)) throw error;
    throw recordValidationError("NOTIFICATION_OUTBOX_RECORD_INVALID");
  }
}

function requireDate(value, field) {
  // Date.prototype.getTime performs an intrinsic brand check. Avoid instanceof,
  // which can invoke Proxy prototype traps for hostile values.
  let time;
  try { time = Date.prototype.getTime.call(value); } catch { time = Number.NaN; }
  if (!Number.isFinite(time)) throw new TypeError(`NOTIFICATION_OUTBOX_${field}_INVALID`);
  return time;
}
function requireLeaseToken(value) {
  if (typeof value !== "string" || value.length < 1 || value.length > 64 ||
      value.trim() !== value || /[\u0000-\u001f\u007f]/.test(value)) {
    throw new TypeError("NOTIFICATION_OUTBOX_LEASE_TOKEN_INVALID");
  }
}
function requireErrorCode(value) {
  if (typeof value !== "string" || value.length < 1 || value.length > 80 ||
      value.trim() !== value || /[\u0000-\u001f\u007f]/.test(value)) {
    throw new TypeError("NOTIFICATION_OUTBOX_ERROR_CODE_INVALID");
  }
}
function snapshotOptions(options) {
  try {
    if (!options || typeof options !== "object" || Array.isArray(options)) throw new TypeError("NOTIFICATION_OUTBOX_WORKER_OPTIONS_INVALID");
    const prototype = Object.getPrototypeOf(options);
    if (prototype !== Object.prototype && prototype !== null) throw new TypeError("NOTIFICATION_OUTBOX_WORKER_OPTIONS_INVALID");
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(options)) {
      if (typeof key !== "string" || !["now", "leaseMs", "maxAttempts", "baseDelayMs", "maxDelayMs"].includes(key)) throw new TypeError("NOTIFICATION_OUTBOX_WORKER_OPTIONS_INVALID");
      const descriptor = Object.getOwnPropertyDescriptor(options, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError("NOTIFICATION_OUTBOX_WORKER_OPTIONS_INVALID");
      Object.defineProperty(snapshot, key, { value: descriptor.value, enumerable: true, writable: false, configurable: false });
    }
    return snapshot;
  } catch {
    throw new TypeError("NOTIFICATION_OUTBOX_WORKER_OPTIONS_INVALID");
  }
}
function readNow(options) {
  // Pure transitions must be reproducible across hosts and test runs. Never
  // silently substitute the worker machine clock when the caller omits time.
  if (options.now === undefined) throw new TypeError("NOTIFICATION_OUTBOX_NOW_REQUIRED");
  const time = requireDate(options.now, "NOW");
  return { date: new Date(time), time };
}
function assertProcessingLease(record, leaseToken, now) {
  assertNotificationOutboxLifecycle(record);
  requireLeaseToken(leaseToken);
  if (record.emailStatus !== "processing" || record.emailLeaseToken !== leaseToken) {
    throw new Error("NOTIFICATION_OUTBOX_LEASE_MISMATCH");
  }
  if (requireDate(record.emailLeaseExpiresAt, "LEASE_EXPIRY") <= now) {
    throw new Error("NOTIFICATION_OUTBOX_LEASE_EXPIRED");
  }
}
function workerOptions(options) {
  const leaseMs = options.leaseMs ?? 30_000;
  const maxAttempts = options.maxAttempts ?? 5;
  if (!Number.isSafeInteger(leaseMs) || leaseMs < 1_000 || leaseMs > MAX_LEASE_MS ||
      !Number.isSafeInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > MAX_ATTEMPTS) {
    throw new TypeError("NOTIFICATION_OUTBOX_WORKER_POLICY_INVALID");
  }
  return { leaseMs, maxAttempts };
}

/**
 * Pure server-side email outbox transitions. The caller must persist each
 * returned snapshot with an atomic compare-and-set on tenant, record status,
 * prior lease token and/or version. This helper does not provide DB atomicity,
 * provider delivery, or distributed-worker exclusivity.
 */
export function claimEmailNotification(record, leaseToken, options = {}) {
  options = snapshotOptions(options);
  record = snapshotRecord(record);
  assertNotificationOutboxLifecycle(record);
  requireLeaseToken(leaseToken);
  const { date: now, time: nowMs } = readNow(options);
  const { leaseMs, maxAttempts } = workerOptions(options);
  if (record.emailStatus === "processing" &&
      requireDate(record.emailLeaseExpiresAt, "LEASE_EXPIRY") > nowMs) {
    throw new Error("NOTIFICATION_OUTBOX_ALREADY_LEASED");
  }
  if (!["pending", "failed", "processing"].includes(record.emailStatus)) {
    throw new Error("NOTIFICATION_OUTBOX_NOT_CLAIMABLE");
  }
  if (!Number.isSafeInteger(record.emailAttempts) || record.emailAttempts >= maxAttempts) {
    throw new Error("NOTIFICATION_OUTBOX_MAX_ATTEMPTS_REACHED");
  }
  if (record.emailStatus === "failed") {
    let nextAttemptAt;
    try {
      nextAttemptAt = requireDate(record.emailNextAttemptAt, "NEXT_ATTEMPT");
    } catch {
      throw new Error("NOTIFICATION_OUTBOX_RETRY_NOT_DUE");
    }
    if (nextAttemptAt > nowMs) throw new Error("NOTIFICATION_OUTBOX_RETRY_NOT_DUE");
  }
  const expiry = new Date(nowMs + leaseMs);
  if (!Number.isFinite(expiry.getTime())) throw new Error("NOTIFICATION_OUTBOX_LEASE_EXPIRY_INVALID");
  return {
    ...record, emailStatus: "processing", emailAttempts: record.emailAttempts + 1,
    emailLeaseToken: leaseToken, emailLeaseExpiresAt: expiry, emailLastAttemptAt: now,
    emailNextAttemptAt: null, emailSentAt: null, emailErrorCode: null,
  };
}

export function completeEmailNotification(record, leaseToken, options = {}) {
  options = snapshotOptions(options);
  record = snapshotRecord(record);
  const { date: now, time: nowMs } = readNow(options);
  assertProcessingLease(record, leaseToken, nowMs);
  return {
    ...record, emailStatus: "sent", emailLeaseToken: null, emailLeaseExpiresAt: null,
    emailSentAt: now, emailNextAttemptAt: null, emailErrorCode: null,
  };
}

export function failEmailNotification(record, leaseToken, errorCode, options = {}) {
  options = snapshotOptions(options);
  requireErrorCode(errorCode);
  record = snapshotRecord(record);
  const { date: now, time: nowMs } = readNow(options);
  assertProcessingLease(record, leaseToken, nowMs);
  const { maxAttempts } = workerOptions(options);
  const baseDelayMs = options.baseDelayMs ?? 30_000;
  const maxDelayMs = options.maxDelayMs ?? 3_600_000;
  if (!Number.isSafeInteger(baseDelayMs) || baseDelayMs < 0 || baseDelayMs > MAX_RETRY_DELAY_MS ||
      !Number.isSafeInteger(maxDelayMs) || maxDelayMs < baseDelayMs || maxDelayMs > MAX_RETRY_DELAY_MS) {
    throw new TypeError("NOTIFICATION_OUTBOX_RETRY_POLICY_INVALID");
  }
  const terminal = record.emailAttempts >= maxAttempts;
  const delay = Math.min(baseDelayMs * (2 ** Math.max(0, record.emailAttempts - 1)), maxDelayMs);
  const next = new Date(nowMs + delay);
  if (!Number.isFinite(next.getTime())) throw new Error("NOTIFICATION_OUTBOX_RETRY_EXPIRY_INVALID");
  return {
    ...record, emailStatus: "failed", emailLeaseToken: null, emailLeaseExpiresAt: null,
    emailErrorCode: errorCode, emailNextAttemptAt: terminal ? null : next,
  };
}
