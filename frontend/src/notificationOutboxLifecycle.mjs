import { assertPlainDataRecord } from "./plainDataContract.mjs";
function requireText(value, field) {
  if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`);
}

function parseTime(value, field) {
  if (typeof value !== "string") throw new TypeError(`INVALID_${field.toUpperCase()}`);
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) throw new TypeError(`INVALID_${field.toUpperCase()}`);
  return parsed;
}

function requireLease(record, workerId, now) {
  if (record.status !== "leased" || record.leaseOwner !== workerId) throw new Error("LEASE_OWNER_MISMATCH");
  if (parseTime(record.leaseUntil, "lease_until") <= parseTime(now, "now")) throw new Error("LEASE_EXPIRED");
}

/**
 * Pure notification-outbox state transitions for a future worker.
 * The durable claim/ack/fail update must be atomic in the database; this helper
 * does not send messages or guarantee distributed-worker exclusivity.
 */
export function claimNotification(record, workerId, options = {}) {
  assertPlainDataRecord(record, "notification");
  assertPlainDataRecord(options, "options");
  for (const field of ["id", "tenantId", "status"]) requireText(record[field], field);
  requireText(workerId, "worker_id");
  const now = options.now ?? new Date().toISOString();
  const nowMs = parseTime(now, "now");
  const leaseMs = options.leaseMs ?? 30000;
  const maxAttempts = options.maxAttempts ?? 5;
  if (!Number.isInteger(leaseMs) || leaseMs < 1000 || !Number.isInteger(maxAttempts) || maxAttempts < 1) throw new Error("INVALID_WORKER_POLICY");
  if (["delivered", "dead"].includes(record.status)) throw new Error("NOTIFICATION_TERMINAL");
  if (record.status === "leased" && parseTime(record.leaseUntil, "lease_until") > nowMs) throw new Error("NOTIFICATION_ALREADY_LEASED");
  if (record.status === "failed" && record.nextAttemptAt && parseTime(record.nextAttemptAt, "next_attempt_at") > nowMs) throw new Error("RETRY_NOT_DUE");
  if (!["queued", "failed", "leased"].includes(record.status)) throw new Error("INVALID_NOTIFICATION_STATE");
  const attempts = Number.isInteger(record.attempts) && record.attempts >= 0 ? record.attempts : 0;
  if (attempts >= maxAttempts) throw new Error("MAX_ATTEMPTS_REACHED");
  return {
    ...record,
    status: "leased",
    attempts: attempts + 1,
    leaseOwner: workerId,
    leaseUntil: new Date(nowMs + leaseMs).toISOString(),
    lastAttemptAt: new Date(nowMs).toISOString(),
  };
}

export function completeNotification(record, workerId, providerMessageId, options = {}) {
  assertPlainDataRecord(record, "notification");
  assertPlainDataRecord(options, "options");
  requireText(providerMessageId, "provider_message_id");
  const now = options.now ?? new Date().toISOString();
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
  assertPlainDataRecord(record, "notification");
  assertPlainDataRecord(options, "options");
  requireText(errorCode, "error_code");
  const now = options.now ?? new Date().toISOString();
  requireLease(record, workerId, now);
  const attempts = Number.isInteger(record.attempts) ? record.attempts : 1;
  const maxAttempts = options.maxAttempts ?? 5;
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1) throw new Error("INVALID_WORKER_POLICY");
  const terminal = attempts >= maxAttempts;
  const baseDelayMs = options.baseDelayMs ?? 30000;
  const maxDelayMs = options.maxDelayMs ?? 3600000;
  if (!Number.isFinite(baseDelayMs) || baseDelayMs < 0 || !Number.isFinite(maxDelayMs) || maxDelayMs < baseDelayMs) {
    throw new Error("INVALID_RETRY_POLICY");
  }
  const delayMs = Math.min(baseDelayMs * (2 ** Math.max(0, attempts - 1)), maxDelayMs);
  return {
    ...record,
    status: terminal ? "dead" : "failed",
    lastErrorCode: errorCode,
    nextAttemptAt: terminal ? null : new Date(parseTime(now, "now") + delayMs).toISOString(),
    leaseOwner: null,
    leaseUntil: null,
  };
}
