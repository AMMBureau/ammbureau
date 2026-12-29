import { snapshotPlainDataRecord } from "./plainDataContract.mjs";
const SYSTEM = new Set(["system", "integration-worker"]);
const TERMINAL = new Set(["processed", "dead_letter"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function system(actor) { if (!actor || !SYSTEM.has(actor.role)) throw new Error("INTEGRATION_WORKER_REQUIRED"); text(actor.id, "actor_id"); }
function attempts(value) {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError("INVALID_WEBHOOK_ATTEMPTS");
  return value;
}
function attemptLimit(value) {
  if (!Number.isSafeInteger(value) || value < 1) throw new TypeError("INVALID_WEBHOOK_MAX_ATTEMPTS");
  return value;
}
function timestamp(value, field) {
  if (typeof value !== "string") throw new TypeError(`INVALID_${field.toUpperCase()}`);
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) throw new TypeError(`INVALID_${field.toUpperCase()}`);
  return parsed;
}
function time(context) {
  // Intake and worker transitions are pure state-machine operations. Require
  // the caller to supply trusted canonical time; never read the host clock.
  if (context.now === undefined) throw new TypeError("WEBHOOK_NOW_REQUIRED");
  timestamp(context.now, "now");
  return context.now;
}

/**
 * Provider webhook inbox state machine. Signature verification, raw-body
 * preservation, event uniqueness, lease CAS, durable retries and domain
 * transaction/outbox writes must be performed by the authenticated server.
 */
export function receiveProviderWebhook(input, context = {}) {
  input = snapshotPlainDataRecord(input, "webhook");
  context = snapshotPlainDataRecord(context, "context");
  for (const key of ["provider", "providerEventId", "tenantId", "eventType", "payloadHash", "idempotencyKey"]) text(input[key], key);
  if (context.signatureVerified !== true) throw new Error("PROVIDER_SIGNATURE_NOT_VERIFIED");
  if (context.providerAllowed !== true) throw new Error("PROVIDER_NOT_ALLOWED");
  if (context.tenantProviderBindingVerified !== true) throw new Error("PROVIDER_TENANT_BINDING_NOT_VERIFIED");
  if (context.duplicateEvent === true) throw new Error("DUPLICATE_PROVIDER_EVENT");
  audit(context);
  const receivedAt = time(context);
  return {
    id: input.provider + ":" + input.providerEventId,
    provider: input.provider, providerEventId: input.providerEventId,
    tenantId: input.tenantId, eventType: input.eventType,
    payloadHash: input.payloadHash, idempotencyKey: input.idempotencyKey,
    status: "queued", attempts: 0, receivedAt, nextAttemptAt: receivedAt,
    updatedAt: receivedAt, lastAuditEventId: context.auditEventId,
  };
}
export function transitionProviderWebhook(record, command, actor, context = {}) {
  record = snapshotPlainDataRecord(record, "webhook_record");
  command = snapshotPlainDataRecord(command, "command");
  actor = snapshotPlainDataRecord(actor, "actor");
  context = snapshotPlainDataRecord(context, "context");
  for (const key of ["id", "provider", "providerEventId", "tenantId", "eventType", "status", "idempotencyKey"]) text(record[key], key);
  // Persisted records are untrusted at this boundary. Do not let strings,
  // fractions, negatives or unsafe integers alter retry accounting through
  // JavaScript addition or comparison coercion.
  attempts(record.attempts);
  if (record.lease !== null && record.lease !== undefined) {
    record.lease = snapshotPlainDataRecord(record.lease, "webhook_lease");
  }
  text(actor?.tenantId, "actor_tenant_id");
  if (actor.tenantId !== record.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  audit(context);
  const now = time(context);
  const next = { ...record, updatedAt: now, lastAuditEventId: context.auditEventId };
  switch(command?.type) {
    case "claim":
      system(actor);
      const reclaimingExpiredLease = record.status === "processing";
      if (!reclaimingExpiredLease && !["queued", "retryable"].includes(record.status)) throw new Error("WEBHOOK_NOT_CLAIMABLE");
      if (reclaimingExpiredLease &&
          (!record.lease || timestamp(record.lease.expiresAt, "lease_expires_at") > timestamp(now, "now"))) {
        throw new Error("WEBHOOK_LEASE_NOT_EXPIRED");
      }
      if (!reclaimingExpiredLease && timestamp(record.nextAttemptAt, "next_attempt_at") > timestamp(now, "now")) throw new Error("WEBHOOK_RETRY_NOT_DUE");
      text(command.leaseId, "lease_id");
      if (reclaimingExpiredLease && command.leaseId === record.lease.id) throw new Error("WEBHOOK_LEASE_ID_REUSE");
      if (timestamp(command.leaseExpiresAt, "lease_expires_at") <= timestamp(now, "now")) throw new Error("INVALID_WEBHOOK_LEASE");
      const limit = attemptLimit(context.maxAttempts);
      if (record.attempts >= limit) throw new Error("WEBHOOK_ATTEMPTS_EXHAUSTED");
      next.status = "processing"; next.attempts = record.attempts + 1;
      next.lease = { id: command.leaseId, workerId: actor.id, expiresAt: command.leaseExpiresAt }; break;
    case "complete":
      system(actor);
      if (record.status !== "processing" || record.lease?.workerId !== actor.id || context.leaseId !== record.lease.id || timestamp(record.lease.expiresAt, "lease_expires_at") <= timestamp(now, "now")) throw new Error("WEBHOOK_LEASE_INVALID");
      text(command.domainReceiptRef, "domain_receipt_ref");
      next.status = "processed"; next.processedAt = now; next.domainReceiptRef = command.domainReceiptRef; next.lease = null; break;
    case "retry":
      system(actor);
      if (record.status !== "processing" || record.lease?.workerId !== actor.id || context.leaseId !== record.lease.id || timestamp(record.lease.expiresAt, "lease_expires_at") <= timestamp(now, "now")) throw new Error("WEBHOOK_LEASE_INVALID");
      const retryLimit = attemptLimit(context.maxAttempts);
      if (record.attempts >= retryLimit) throw new Error("WEBHOOK_ATTEMPTS_EXHAUSTED");
      text(command.failureCode, "failure_code");
      if (timestamp(command.nextAttemptAt, "next_attempt_at") <= timestamp(now, "now")) throw new Error("INVALID_RETRY_TIME");
      next.status = "retryable"; next.failureCode = command.failureCode; next.nextAttemptAt = command.nextAttemptAt; next.lease = null; break;
    case "dead-letter":
      system(actor);
      if (!["queued", "retryable", "processing"].includes(record.status)) throw new Error("WEBHOOK_DEAD_LETTER_NOT_ALLOWED");
      if (record.status === "processing") {
        const leaseExpired = record.lease && timestamp(record.lease.expiresAt, "lease_expires_at") <= timestamp(now, "now");
        if (leaseExpired) {
          const deadLetterLimit = attemptLimit(context.maxAttempts);
          if (record.attempts < deadLetterLimit) throw new Error("WEBHOOK_LEASE_INVALID");
        } else if (record.lease?.workerId !== actor.id || context.leaseId !== record.lease.id) {
          throw new Error("WEBHOOK_LEASE_INVALID");
        }
      }
      text(command.reasonCode, "reason_code");
      next.status = "dead_letter"; next.deadLetterReason = command.reasonCode; next.deadLetteredAt = now; next.lease = null; break;
    default: throw new Error("UNKNOWN_WEBHOOK_COMMAND");
  }
  return next;
}
export function isWebhookTerminal(status) { return TERMINAL.has(status); }
