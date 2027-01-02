import { normalizeTenantScope } from "./tenantScope.mjs";

const AUDIT_ACTION = /^[a-z][a-z0-9_.:-]{1,79}$/;
const TARGET_TYPE = /^[A-Za-z][A-Za-z0-9_.:-]{0,79}$/;
const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const CATEGORIES = new Set(["introduction", "wali", "counseling", "event", "security", "system"]);
const SECRET_KEY = /password|secret|token|authorization|cookie|credential|api.?key|private.?key/i;
const MAX_NOTIFICATIONS = 100;
const MAX_WEBHOOK_OUTBOX_RECORDS = 100;
const MAX_AUDIT_METADATA_BYTES = 64 * 1024;
const MAX_AUDIT_METADATA_NODES = 2_000;
function throwIfAborted(signal) {
  if (signal?.aborted) throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
}

const AUDIT_TRANSACTION_OPTIONS = Object.freeze({
  readConcern: Object.freeze({ level: "snapshot" }),
  writeConcern: Object.freeze({ w: "majority" }),
  readPreference: "primary",
  // Bound the server-side commit command. The driver still owns retry and
  // uncertain-commit reconciliation; this does not bound callback operations.
  maxCommitTimeMS: 10_000,
});

function plainRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
function snapshotRecord(value, allowedKeys, label) {
  try {
    if (!plainRecord(value)) throw new Error(label);
    const output = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string" || !allowedKeys.has(key)) throw new Error(label);
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error(label);
      Object.defineProperty(output, key, { value: descriptor.value, enumerable: true });
    }
    return output;
  } catch {
    throw new TypeError(label);
  }
}
function snapshotArray(value, maxItems, label) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new Error(label);
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 ||
        lengthDescriptor.value > maxItems) throw new Error(label);
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1 || keys.some((key) => key !== "length" &&
        (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) {
      throw new Error(label);
    }
    const output = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error(label);
      output.push(descriptor.value);
    }
    return output;
  } catch {
    throw new TypeError(label);
  }
}
function snapshotMetadata(value, depth = 0, seen = new WeakSet(), budget = { bytes: 0, nodes: 0 }) {
  if (depth > 8) throw new TypeError("AUDIT_METADATA_DEPTH_EXCEEDED");
  budget.nodes += 1;
  if (budget.nodes > MAX_AUDIT_METADATA_NODES) throw new TypeError("AUDIT_METADATA_SIZE_EXCEEDED");
  if (typeof value === "string") {
    budget.bytes += Buffer.byteLength(value, "utf8");
    if (budget.bytes > MAX_AUDIT_METADATA_BYTES) throw new TypeError("AUDIT_METADATA_SIZE_EXCEEDED");
    return value;
  }
  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "object") throw new TypeError("AUDIT_METADATA_VALUE_INVALID");
  if (seen.has(value)) throw new TypeError("AUDIT_METADATA_CYCLE_INVALID");
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      const values = snapshotArray(value, 100, "AUDIT_METADATA_ARRAY_INVALID");
      return values.map((item) => snapshotMetadata(item, depth + 1, seen, budget));
    }
    if (!plainRecord(value)) throw new TypeError("AUDIT_METADATA_OBJECT_INVALID");
    const output = Object.create(null);
    const keys = Reflect.ownKeys(value);
    if (keys.length > 100) throw new TypeError("AUDIT_METADATA_SIZE_EXCEEDED");
    for (const key of keys) {
      if (typeof key !== "string" || SECRET_KEY.test(key)) throw new TypeError("AUDIT_METADATA_SENSITIVE_FIELD_FORBIDDEN");
      budget.bytes += Buffer.byteLength(key, "utf8");
      if (budget.bytes > MAX_AUDIT_METADATA_BYTES) throw new TypeError("AUDIT_METADATA_SIZE_EXCEEDED");
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError("AUDIT_METADATA_ACCESSOR_INVALID");
      Object.defineProperty(output, key, { value: snapshotMetadata(descriptor.value, depth + 1, seen, budget), enumerable: true });
    }
    return output;
  } finally {
    seen.delete(value);
  }
}
function prepareWebhookOutboxRecords(items) {
  const snapshot = snapshotArray(items, MAX_WEBHOOK_OUTBOX_RECORDS, "TENANT_MUTATION_WEBHOOK_OUTBOX_INVALID");
  return snapshot.map((item) => {
    const value = snapshotRecord(item, new Set([
      "deliveryId", "providerId", "endpointId", "eventId", "payloadRef",
      "availableAtSeconds", "maxAttempts",
    ]), "TENANT_MUTATION_WEBHOOK_OUTBOX_RECORD_INVALID");
    for (const key of ["deliveryId", "providerId", "endpointId", "eventId", "payloadRef"]) {
      if (typeof value[key] !== "string" || value[key].trim() !== value[key] ||
          value[key].length < 1 || value[key].length > 256) {
        throw new TypeError("TENANT_MUTATION_WEBHOOK_OUTBOX_RECORD_INVALID");
      }
    }
    if (!Number.isSafeInteger(value.availableAtSeconds) || value.availableAtSeconds < 0 || value.availableAtSeconds > 8_640_000_000_000 ||
        !Number.isSafeInteger(value.maxAttempts) || value.maxAttempts < 1 || value.maxAttempts > 12) {
      throw new TypeError("TENANT_MUTATION_WEBHOOK_OUTBOX_RECORD_INVALID");
    }
    return Object.freeze({
      deliveryId: value.deliveryId,
      providerId: value.providerId,
      endpointId: value.endpointId,
      eventId: value.eventId,
      payloadRef: value.payloadRef,
      state: "queued",
      attemptCount: 0,
      maxAttempts: value.maxAttempts,
      availableAt: new Date(value.availableAtSeconds * 1000),
    });
  });
}

function prepareNotifications(items) {
  const snapshot = snapshotArray(items, MAX_NOTIFICATIONS, "TENANT_MUTATION_NOTIFICATIONS_INVALID");
  return snapshot.map((item) => {
    const value = snapshotRecord(item, new Set(["recipientAccountId", "category", "title", "body", "actionUrl", "idempotencyKey"]), "TENANT_MUTATION_NOTIFICATION_INVALID");
    if (typeof value.recipientAccountId !== "string" || !OBJECT_ID.test(value.recipientAccountId) ||
        !CATEGORIES.has(value.category) ||
        typeof value.title !== "string" || value.title.trim() !== value.title || value.title.length < 1 || value.title.length > 140 ||
        typeof value.body !== "string" || value.body.trim() !== value.body || value.body.length < 1 || value.body.length > 2000 ||
        typeof value.idempotencyKey !== "string" || value.idempotencyKey.trim() !== value.idempotencyKey || value.idempotencyKey.length < 1 || value.idempotencyKey.length > 180 ||
        (value.actionUrl !== undefined && (typeof value.actionUrl !== "string" || value.actionUrl.length > 300))) {
      throw new TypeError("TENANT_MUTATION_NOTIFICATION_INVALID");
    }
    return Object.freeze(value);
  });
}

/**
 * Execute a tenant-owned domain mutation, append-only audit event and
 * notification outbox inserts in one MongoDB transaction.
 *
 * Dependencies are injected so the application composition root must provide
 * its authenticated tenant-context runner and canonical Mongoose models.
 * The callback must perform only database work using the supplied session;
 * external effects belong in an outbox worker after commit.
 */
export async function commitTenantMutation(input, dependencies) {
  const args = snapshotRecord(input, new Set(["tenantScope", "actorType", "actorId", "action", "targetType", "targetId", "metadata", "ip", "notifications", "webhookOutboxRecords", "mutate", "signal"]), "TENANT_MUTATION_INPUT_INVALID");
  const deps = snapshotRecord(dependencies, new Set(["connection", "runWithTenant", "AuditLog", "NotificationOutbox", "WebhookDeliveryOutbox"]), "TENANT_MUTATION_DEPENDENCIES_INVALID");
  if (args.signal !== undefined && !(args.signal instanceof AbortSignal)) throw new TypeError("TENANT_MUTATION_SIGNAL_INVALID");
  throwIfAborted(args.signal);
  const scope = normalizeTenantScope(args.tenantScope);
  const actorType = args.actorType ?? "user";
  const webhookOutboxRecords = prepareWebhookOutboxRecords(args.webhookOutboxRecords ?? []);
  const actorIdValid = actorType === "user"
    ? typeof args.actorId === "string" && OBJECT_ID.test(args.actorId)
    : ["application", "system"].includes(actorType) && args.actorId === undefined;
  if (!OBJECT_ID.test(scope.tenantId) || !actorIdValid ||
      !["user", "application", "system"].includes(actorType) ||
      typeof args.action !== "string" || !AUDIT_ACTION.test(args.action) ||
      typeof args.targetType !== "string" || !TARGET_TYPE.test(args.targetType) ||
      typeof args.targetId !== "string" || args.targetId.length < 1 || args.targetId.length > 128 ||
      typeof args.mutate !== "function" || typeof deps.runWithTenant !== "function" ||
      !deps.connection || typeof deps.connection.startSession !== "function" ||
      !deps.AuditLog || typeof deps.AuditLog.create !== "function" ||
      !deps.NotificationOutbox || typeof deps.NotificationOutbox.create !== "function" ||
      (webhookOutboxRecords.length && (!deps.WebhookDeliveryOutbox || typeof deps.WebhookDeliveryOutbox.create !== "function"))) {
    throw new TypeError("TENANT_MUTATION_ARGUMENTS_INVALID");
  }
  const metadata = snapshotMetadata(args.metadata ?? Object.create(null));
  const notifications = prepareNotifications(args.notifications ?? []);
  const ip = args.ip === undefined ? undefined : (typeof args.ip === "string" && args.ip.length <= 64 ? args.ip : (() => { throw new TypeError("TENANT_MUTATION_IP_INVALID"); })());
  const session = await deps.connection.startSession();
  if (!session || typeof session.withTransaction !== "function" || typeof session.endSession !== "function") {
    try { await session?.endSession?.(); } catch {}
    throw new TypeError("TENANT_MUTATION_SESSION_INVALID");
  }
  try {
    throwIfAborted(args.signal);
    return await session.withTransaction(async () => deps.runWithTenant(scope, async () => {
      throwIfAborted(args.signal);
      const result = await args.mutate(Object.freeze({ session, tenantId: scope.tenantId, actorType, actorId: args.actorId, signal: args.signal }));
      // Abort after any awaited domain write must reject the transaction callback
      // so MongoDB rolls back the domain mutation together with its audit/outbox.
      throwIfAborted(args.signal);
      await deps.AuditLog.create([{
        tenantId: scope.tenantId, actorType, ...(args.actorId ? { actorId: args.actorId } : {}), action: args.action,
        targetType: args.targetType, targetId: args.targetId, metadata, ip,
      }], { session });
      throwIfAborted(args.signal);
      if (webhookOutboxRecords.length) {
        await deps.WebhookDeliveryOutbox.create(webhookOutboxRecords.map((record) => ({
          ...record, tenantId: scope.tenantId,
        })), { session });
        throwIfAborted(args.signal);
      }
      if (notifications.length) {
        await deps.NotificationOutbox.create(notifications.map((notification) => ({
          ...notification, tenantId: scope.tenantId,
        })), { session });
        throwIfAborted(args.signal);
      }
      throwIfAborted(args.signal);
      return result;
    }), AUDIT_TRANSACTION_OPTIONS);
  } finally {
    await session.endSession();
  }
}
