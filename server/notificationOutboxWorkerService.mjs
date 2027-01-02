import { commitTenantMutation } from "./tenantMutationTransaction.mjs";
import { claimEmailNotification, completeEmailNotification, failEmailNotification } from "./notificationOutboxWorkerPolicy.mjs";

const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const COMMANDS = new Set(["claim", "complete", "fail"]);
const OUTBOX_RECORD_QUERY_MAX_TIME_MS = 10000;
const MUTABLE_FIELDS = [
  "emailStatus", "emailAttempts", "emailLastAttemptAt", "emailLeaseToken",
  "emailLeaseExpiresAt", "emailSentAt", "emailNextAttemptAt", "emailErrorCode",
];
function snapshotRecord(value, allowed, code, required = []) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some((key) => typeof key !== "string" || !allowed.includes(key)) ||
        required.some((key) => !keys.includes(key))) throw new Error();
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}
function canonicalDate(value) {
  if (typeof value !== "string") throw new TypeError("OUTBOX_SERVICE_NOW_INVALID");
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds) || new Date(milliseconds).toISOString() !== value) {
    throw new TypeError("OUTBOX_SERVICE_NOW_INVALID");
  }
  return new Date(milliseconds);
}

/**
 * Persist a notification email-worker transition using tenant scope,
 * optimistic document concurrency, and an append-only audit in one transaction.
 * Provider delivery must happen outside this callback after a successful claim;
 * only the current unexpired lease may complete or fail the record.
 */
export async function transitionNotificationOutboxEmail(input, dependencies) {
  const args = snapshotRecord(input, [
    "tenantScope", "workerId", "recordId", "expectedVersion", "command",
    "leaseToken", "errorCode", "now", "leaseMs", "maxAttempts", "baseDelayMs", "maxDelayMs", "signal",
  ], "OUTBOX_SERVICE_INPUT_INVALID", [
    "tenantScope", "workerId", "recordId", "expectedVersion", "command", "leaseToken", "now",
  ]);
  const deps = snapshotRecord(dependencies, [
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox", "authorizeOutboxWorker",
  ], "OUTBOX_SERVICE_DEPENDENCIES_INVALID");
  if ((args.signal !== undefined && !(typeof AbortSignal !== "undefined" && args.signal instanceof AbortSignal)) ||
      typeof args.workerId !== "string" || args.workerId.trim() !== args.workerId ||
      args.workerId.length < 1 || args.workerId.length > 128 ||
      typeof args.recordId !== "string" || !OBJECT_ID.test(args.recordId) ||
      !Number.isSafeInteger(args.expectedVersion) || args.expectedVersion < 0 ||
      !COMMANDS.has(args.command) ||
      typeof args.leaseToken !== "string" || args.leaseToken.length < 1 || args.leaseToken.length > 64 ||
      (args.command === "fail" && (typeof args.errorCode !== "string" || !args.errorCode.trim())) ||
      (args.command !== "fail" && args.errorCode !== undefined) ||
      typeof deps.NotificationOutbox?.findOne !== "function" ||
      typeof deps.authorizeOutboxWorker !== "function") {
    throw new TypeError("OUTBOX_SERVICE_ARGUMENTS_INVALID");
  }
  if (args.signal?.aborted) {
    throw args.signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  }
  const now = canonicalDate(args.now);
  const policyOptions = Object.create(null);
  policyOptions.now = now;
  for (const key of ["leaseMs", "maxAttempts", "baseDelayMs", "maxDelayMs"]) {
    if (args[key] !== undefined) policyOptions[key] = args[key];
  }
  const action = "notification.email." + args.command;
  return commitTenantMutation({
    tenantScope: args.tenantScope,
    actorType: "application",
    action,
    targetType: "NotificationOutbox",
    targetId: args.recordId,
    metadata: { workerId: args.workerId, command: args.command, expectedVersion: args.expectedVersion },
    notifications: [],
    signal: args.signal,
    mutate: async ({ session, tenantId, signal }) => {
      const authorized = await deps.authorizeOutboxWorker({
        session, tenantId, workerId: args.workerId, command: args.command, signal,
      });
      if (signal?.aborted) throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
      if (authorized !== true) throw new Error("OUTBOX_WORKER_NOT_AUTHORIZED");
      const recordQuery = deps.NotificationOutbox.findOne({
        _id: args.recordId, tenantId,
      });
      if (!recordQuery || typeof recordQuery.maxTimeMS !== "function" || typeof recordQuery.session !== "function") {
        throw new TypeError("OUTBOX_RECORD_QUERY_ADAPTER_INVALID");
      }
      const record = await recordQuery.maxTimeMS(OUTBOX_RECORD_QUERY_MAX_TIME_MS).session(session);
      if (!record) throw new Error("OUTBOX_RECORD_NOT_FOUND");
      if (!Number.isSafeInteger(record.version) || record.version < 0) {
        throw new Error("OUTBOX_VERSION_MIGRATION_REQUIRED");
      }
      if (record.version !== args.expectedVersion) throw new Error("OUTBOX_VERSION_CONFLICT");
      const snapshot = Object.create(null);
      for (const key of MUTABLE_FIELDS) snapshot[key] = record[key] ?? null;
      const next = args.command === "claim"
        ? claimEmailNotification(snapshot, args.leaseToken, policyOptions)
        : args.command === "complete"
          ? completeEmailNotification(snapshot, args.leaseToken, policyOptions)
          : failEmailNotification(snapshot, args.leaseToken, args.errorCode, policyOptions);
      for (const key of MUTABLE_FIELDS) record[key] = next[key] ?? null;
      await record.save({ session });
      return Object.freeze({
        recordId: String(record._id),
        emailStatus: record.emailStatus,
        emailAttempts: record.emailAttempts,
        version: record.version,
        leaseExpiresAt: record.emailLeaseExpiresAt ? record.emailLeaseExpiresAt.toISOString() : null,
        emailSentAt: record.emailSentAt ? record.emailSentAt.toISOString() : null,
      });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
