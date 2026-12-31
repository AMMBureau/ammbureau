import { normalizeTenantScope } from "./tenantScope.mjs";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";
import { verifyWooCommerceWebhook } from "./woocommerceWebhookSecurityPolicy.mjs";

const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const PAYLOAD_REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,499}$/;
const MAX_WEBHOOK_BODY_BYTES = 1_048_576;
const WOOCOMMERCE_RECEIPT_QUERY_MAX_TIME_MS = 10_000;

function snapshotRecord(value, allowed, code, exact = true) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(code);
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error(code);
    const keys = Reflect.ownKeys(value);
    if ((exact && keys.length !== allowed.length) || keys.some((key) => typeof key !== "string" || !allowed.includes(key))) throw new Error(code);
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error(code);
      output[key] = descriptor.value;
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}
function snapshotHeaders(value) {
  const headers = snapshotRecord(value, ["signature", "deliveryId", "topic", "source", "rawBody"], "WOOCOMMERCE_WEBHOOK_HEADERS_INVALID");
  let rawBody;
  if (typeof headers.rawBody === "string") {
    if (Buffer.byteLength(headers.rawBody, "utf8") > MAX_WEBHOOK_BODY_BYTES) throw new TypeError("WOOCOMMERCE_WEBHOOK_BODY_INVALID");
    rawBody = Buffer.from(headers.rawBody, "utf8");
  } else if (Buffer.isBuffer(headers.rawBody)) {
    if (headers.rawBody.byteLength > MAX_WEBHOOK_BODY_BYTES) throw new TypeError("WOOCOMMERCE_WEBHOOK_BODY_INVALID");
    rawBody = Buffer.from(headers.rawBody);
  }
  else throw new TypeError("WOOCOMMERCE_WEBHOOK_BODY_INVALID");
  return Object.freeze({ ...headers, rawBody });
}
function canonicalDate(value) {
  if (typeof value !== "string") throw new TypeError("WOOCOMMERCE_WEBHOOK_RECEIVED_AT_INVALID");
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds) || new Date(milliseconds).toISOString() !== value) {
    throw new TypeError("WOOCOMMERCE_WEBHOOK_RECEIVED_AT_INVALID");
  }
  return new Date(milliseconds);
}
function duplicateResult(existing, delivery) {
  if (!existing || existing.bodySha256 !== delivery.bodySha256 ||
      existing.storeId !== delivery.storeId || existing.topic !== delivery.topic) {
    throw new Error("WOOCOMMERCE_WEBHOOK_DELIVERY_ID_COLLISION");
  }
  return Object.freeze({ accepted: true, duplicate: true, deliveryId: delivery.deliveryId, dedupeKey: delivery.dedupeKey });
}

/**
 * Verify a WooCommerce webhook, store its raw body only through the injected
 * encrypted-payload adapter, then commit a tenant-scoped immutable receipt and
 * audit event. Raw payload bytes never enter MongoDB, audit metadata or logs.
 */
export async function receiveWooCommerceWebhook(input, dependencies) {
  const args = snapshotRecord(input, ["tenantScope", "storeId", "headers", "receivedAt"], "WOOCOMMERCE_WEBHOOK_INPUT_INVALID");
  const deps = snapshotRecord(dependencies, [
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox",
    "WooCommerceWebhookReceipt", "resolveTrustedStoreContext", "getWebhookSecret",
    "persistEncryptedPayload", "deleteEncryptedPayload",
  ], "WOOCOMMERCE_WEBHOOK_DEPENDENCIES_INVALID");
  const scope = normalizeTenantScope(args.tenantScope);
  if (typeof args.storeId !== "string" || !IDENTIFIER.test(args.storeId) ||
      typeof deps.resolveTrustedStoreContext !== "function" ||
      typeof deps.getWebhookSecret !== "function" ||
      typeof deps.persistEncryptedPayload !== "function" ||
      typeof deps.deleteEncryptedPayload !== "function" ||
      !deps.WooCommerceWebhookReceipt ||
      typeof deps.WooCommerceWebhookReceipt.findOne !== "function" ||
      typeof deps.WooCommerceWebhookReceipt.create !== "function") {
    throw new TypeError("WOOCOMMERCE_WEBHOOK_ARGUMENTS_INVALID");
  }
  const receivedAt = canonicalDate(args.receivedAt);
  const headers = snapshotHeaders(args.headers);
  const storeContext = await deps.resolveTrustedStoreContext({
    tenantId: scope.tenantId, storeId: args.storeId,
  });
  const trusted = snapshotRecord(storeContext, [
    "tenantId", "storeId", "storeOrigin", "environment", "allowedTopics",
  ], "WOOCOMMERCE_WEBHOOK_STORE_CONTEXT_INVALID");
  if (trusted.tenantId !== scope.tenantId || trusted.storeId !== args.storeId) {
    throw new Error("WOOCOMMERCE_WEBHOOK_STORE_SCOPE_MISMATCH");
  }
  const secret = await deps.getWebhookSecret({ tenantId: scope.tenantId, storeId: args.storeId });
  const verified = verifyWooCommerceWebhook(headers, trusted, secret);
  if (!verified.ok) throw new Error("WOOCOMMERCE_WEBHOOK_REJECTED:" + verified.code);
  const delivery = verified.delivery;

  const existing = await deps.runWithTenant(scope, () => {
    const query = deps.WooCommerceWebhookReceipt.findOne({
      tenantId: scope.tenantId, dedupeKey: delivery.dedupeKey,
    });
    if (!query || typeof query.maxTimeMS !== "function") {
      throw new TypeError("WOOCOMMERCE_WEBHOOK_RECEIPT_QUERY_INVALID");
    }
    return query.maxTimeMS(WOOCOMMERCE_RECEIPT_QUERY_MAX_TIME_MS);
  });
  if (existing) return duplicateResult(existing, delivery);

  const encryptedPayloadRef = await deps.persistEncryptedPayload({
    tenantId: scope.tenantId,
    storeId: args.storeId,
    dedupeKey: delivery.dedupeKey,
    bodySha256: delivery.bodySha256,
    rawBody: headers.rawBody,
  });
  if (typeof encryptedPayloadRef !== "string" || !PAYLOAD_REF.test(encryptedPayloadRef)) {
    try {
      await deps.deleteEncryptedPayload({
        tenantId: scope.tenantId, storeId: args.storeId, encryptedPayloadRef,
      });
    } catch {
      throw new Error("WOOCOMMERCE_WEBHOOK_PAYLOAD_CLEANUP_REQUIRED");
    }
    throw new TypeError("WOOCOMMERCE_WEBHOOK_ENCRYPTED_PAYLOAD_REFERENCE_INVALID");
  }

  try {
    const result = await commitTenantMutation({
      tenantScope: scope,
      actorType: "application",
      action: "woocommerce.webhook.received",
      targetType: "WooCommerceWebhookReceipt",
      targetId: delivery.deliveryId,
      metadata: {
        storeId: delivery.storeId,
        topic: delivery.topic,
        dedupeKey: delivery.dedupeKey,
        bodySha256: delivery.bodySha256,
      },
      notifications: [],
      mutate: async ({ session, tenantId }) => {
        const [receipt] = await deps.WooCommerceWebhookReceipt.create([{
          tenantId,
          storeId: delivery.storeId,
          deliveryId: delivery.deliveryId,
          topic: delivery.topic,
          sourceOrigin: delivery.sourceOrigin,
          dedupeKey: delivery.dedupeKey,
          bodySha256: delivery.bodySha256,
          encryptedPayloadRef,
          receivedAt,
        }], { session });
        return Object.freeze({
          receiptId: String(receipt._id),
          deliveryId: delivery.deliveryId,
          dedupeKey: delivery.dedupeKey,
        });
      },
    }, {
      connection: deps.connection,
      runWithTenant: deps.runWithTenant,
      AuditLog: deps.AuditLog,
      NotificationOutbox: deps.NotificationOutbox,
    });
    return Object.freeze({ accepted: true, duplicate: false, ...result });
  } catch (error) {
    if (error && typeof error === "object" && error.code === 11000) {
      let duplicate;
      try {
        duplicate = await deps.runWithTenant(scope, () => {
          const query = deps.WooCommerceWebhookReceipt.findOne({
            tenantId: scope.tenantId, dedupeKey: delivery.dedupeKey,
          });
          if (!query || typeof query.maxTimeMS !== "function") {
            throw new TypeError("WOOCOMMERCE_WEBHOOK_RECEIPT_QUERY_INVALID");
          }
          return query.maxTimeMS(WOOCOMMERCE_RECEIPT_QUERY_MAX_TIME_MS);
        });
      } catch {
        try {
          await deps.deleteEncryptedPayload({
            tenantId: scope.tenantId, storeId: args.storeId, encryptedPayloadRef,
          });
        } catch {
          throw new Error("WOOCOMMERCE_WEBHOOK_PAYLOAD_CLEANUP_REQUIRED");
        }
        throw error;
      }
      if (duplicate) {
        // A storage adapter may deduplicate objects by the receipt dedupe key.
        // Never delete an object that the winning receipt already references.
        if (duplicate.encryptedPayloadRef !== encryptedPayloadRef) {
          try {
            await deps.deleteEncryptedPayload({
              tenantId: scope.tenantId, storeId: args.storeId, encryptedPayloadRef,
            });
          } catch {
            throw new Error("WOOCOMMERCE_WEBHOOK_PAYLOAD_CLEANUP_REQUIRED");
          }
        }
        return duplicateResult(duplicate, delivery);
      }
    }
    try {
      await deps.deleteEncryptedPayload({
        tenantId: scope.tenantId, storeId: args.storeId, encryptedPayloadRef,
      });
    } catch {
      throw new Error("WOOCOMMERCE_WEBHOOK_PAYLOAD_CLEANUP_REQUIRED");
    }
    throw error;
  }
}
