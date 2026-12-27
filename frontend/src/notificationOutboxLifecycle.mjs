import { snapshotPlainDataRecord } from "./plainDataContract.mjs";
const MAX_DATE_MS = 8_640_000_000_000_000;
const MAX_LEASE_MS = 86_400_000;
const MAX_ATTEMPTS = 100;

function requireText(value, field) {
  if (typeof value !== "string" || value.trim() === "" || value.length > 256 || /[\u0000-\u001f\u007f]/.test(value)) throw new TypeError(`INVALID_${field.toUpperCase()}`);
}
function parseTime(value, field) {
  if (typeof value !== "string") throw new TypeError(`INVALID_${field.toUpperCase()}`);
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) throw new TypeError(`INVALID_${field.toUpperCase()}`);
  return parsed;
}
function attemptCount(value, field = "attempts", minimum = 0) {
  if (!Number.isSafeInteger(value) || value < minimum || value > MAX_ATTEMPTS) throw new Error(`INVALID_${field.toUpperCase()}`);
  return value;
}
function requireLease(record, workerId, now) {
  if (record.status !== "leased" || record.leaseOwner !== workerId) throw new Error("LEASE_OWNER_MISMATCH");
  if (parseTime(record.leaseUntil, "lease_until") <= parseTime(now, "now")) throw new Error("LEASE_EXPIRED");
}
function workerPolicy(options) {
  const leaseMs = options.leaseMs ?? 30000;
  const maxAttempts = options.maxAttempts ?? 5;
  if (!Number.isSafeInteger(leaseMs) || leaseMs < 1000 || leaseMs > MAX_LEASE_MS ||
      !Number.isSafeInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > MAX_ATTEMPTS) {
    throw new Error("INVALID_WORKER_POLICY");
  }
  return { leaseMs, maxAttempts };
}
function retryPolicy(options) {
  const maxAttempts = options.maxAttempts ?? 5;
  const baseDelayMs = options.baseDelayMs ?? 30000;
  const maxDelayMs = options.maxDelayMs ?? 3600000;
  if (!Number.isSafeInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > MAX_ATTEMPTS ||
      !Number.isSafeInteger(baseDelayMs) || baseDelayMs < 0 ||
      !Number.isSafeInteger(maxDelayMs) || maxDelayMs < baseDelayMs) {
    throw new Error("INVALID_RETRY_POLICY");
  }
  return { maxAttempts, baseDelayMs, maxDelayMs };
}

/**
 * Pure notification-outbox state transitions for a future worker.
 * The durable claim/ack/fail update must be atomic in the database; this helper
 * does not send messages or guarantee distributed-worker exclusivity.
 */
export function claimNotification(record, workerId, options = {}) {
  record = snapshotPlainDataRecord(record, "notification");
  options = snapshotPlainDataRecord(options, "options");
  for (const field of ["id", "tenantId", "status"]) requireText(record[field], field);
  requireText(workerId, "worker_id");
  if (options.now === undefined) throw new TypeError("NOTIFICATION_OUTBOX_NOW_REQUIRED");
  const now = options.now;
  const nowMs = parseTime(now, "now");
  const { leaseMs, maxAttempts } = workerPolicy(options);
  if (record.attempts !== undefined) attemptCount(record.attempts);
  if (["delivered", "dead"].includes(record.status)) throw new Error("NOTIFICATION_TERMINAL");
  if (record.status === "leased" && parseTime(record.leaseUntil, "lease_until") > nowMs) throw new Error("NOTIFICATION_ALREADY_LEASED");
  if (record.status === "failed") {
    // Failed records must retain an explicit retry deadline. Treat a missing or
    // malformed deadline as corrupt persisted state rather than retrying early.
    if (record.nextAttemptAt === undefined || record.nextAttemptAt === null) throw new Error("INVALID_NEXT_ATTEMPT_AT");
    if (parseTime(record.nextAttemptAt, "next_attempt_at") > nowMs) throw new Error("RETRY_NOT_DUE");
  }
  if (!["queued", "failed", "leased"].includes(record.status)) throw new Error("INVALID_NOTIFICATION_STATE");
  const attempts = record.attempts ?? 0;
  if (attempts >= maxAttempts) throw new Error("MAX_ATTEMPTS_REACHED");
  const leaseUntilMs = nowMs + leaseMs;
  if (leaseUntilMs > MAX_DATE_MS) throw new Error("INVALID_LEASE_EXPIRY");
  return {
    ...record,
    status: "leased",
    attempts: attempts + 1,
    leaseOwner: workerId,
    leaseUntil: new Date(leaseUntilMs).toISOString(),
    lastAttemptAt: new Date(nowMs).toISOString(),
  };
}

export function completeNotification(record, workerId, providerMessageId, options = {}) {
  record = snapshotPlainDataRecord(record, "notification");
  options = snapshotPlainDataRecord(options, "options");
  requireText(providerMessageId, "provider_message_id");
  requireText(workerId, "worker_id");
  if (options.now === undefined) throw new TypeError("NOTIFICATION_OUTBOX_NOW_REQUIRED");
  const now = options.now;
  requireLease(record, workerId, now);
  return {
    ...record,
    status: "delivered",
    providerMessageId,
    deliveredAt: new Date(parseTime(now, "now")).toISOString(),
    leaseOwner: null,
    leaseUntil: null,
  };
}

export function failNotification(record, workerId, errorCode, options = {}) {
  record = snapshotPlainDataRecord(record, "notification");
  options = snapshotPlainDataRecord(options, "options");
  requireText(errorCode, "error_code");
  requireText(workerId, "worker_id");
  if (options.now === undefined) throw new TypeError("NOTIFICATION_OUTBOX_NOW_REQUIRED");
  const now = options.now;
  requireLease(record, workerId, now);
  const attempts = attemptCount(record.attempts, "attempts", 1);
  const { maxAttempts, baseDelayMs, maxDelayMs } = retryPolicy(options);
  const terminal = attempts >= maxAttempts;
  const exponent = Math.max(0, attempts - 1);
  const delayMs = Math.min(baseDelayMs * (2 ** exponent), maxDelayMs);
  const nowMs = parseTime(now, "now");
  const retryAtMs = nowMs + delayMs;
  if (!Number.isFinite(retryAtMs) || retryAtMs > MAX_DATE_MS) throw new Error("INVALID_RETRY_EXPIRY");
  return {
    ...record,
    status: terminal ? "dead" : "failed",
    lastErrorCode: errorCode,
    nextAttemptAt: terminal ? null : new Date(retryAtMs).toISOString(),
    leaseOwner: null,
    leaseUntil: null,
  };
}
