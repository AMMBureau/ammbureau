import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const MAX_BODY_BYTES = 1_048_576;
const ALLOWED_TOPICS = new Set([
  "order.created",
  "order.updated",
  "order.deleted",
  "product.created",
  "product.updated",
  "product.deleted",
]);
const INPUT_KEYS = ["signature", "deliveryId", "topic", "source", "rawBody"];
const CONTEXT_KEYS = ["tenantId", "storeId", "storeOrigin", "environment", "allowedTopics"];

function isPlainRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function readDataRecord(value, allowedKeys) {
  if (!isPlainRecord(value)) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length !== allowedKeys.length || keys.some((key) => typeof key !== "string" || !allowedKeys.includes(key))) return null;
  const result = Object.create(null);
  for (const key of allowedKeys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
    result[key] = descriptor.value;
  }
  return result;
}

function isIdentifier(value) {
  return typeof value === "string" && value.length > 0 && value.length <= 128 &&
    value === value.trim() && /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value);
}

function readAllowedTopics(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
  // Do not read array.length through property access: allowedTopics may be
  // supplied by an untrusted adapter and a Proxy get trap must not execute.
  const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
  if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
      !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 1 ||
      lengthDescriptor.value > ALLOWED_TOPICS.size) return null;
  const length = lengthDescriptor.value;
  const keys = Reflect.ownKeys(value);
  if (keys.length !== length + 1 ||
      keys.some((key) => key !== "length" &&
        (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) return null;
  const result = [];
  for (let index = 0; index < length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
    const topic = descriptor.value;
    if (typeof topic !== "string" || !ALLOWED_TOPICS.has(topic) || result.includes(topic)) return null;
    result.push(topic);
  }
  return result;
}

function normalizeHttpsOrigin(value, allowLocalHttp) {
  if (typeof value !== "string" || value.length > 512 || value !== value.trim() ||
      value.includes("\\") ||
      /[\\u0000-\\u0020\\u007f\\p{Cc}\\u061c\\u200e\\u200f\\u202a-\\u202e\\u2066-\\u2069\\p{Zl}\\p{Zp}]/u.test(value)) return null;
  try {
    // Reject raw authority syntax that WHATWG URL parsing may normalize.
    const authority = value.match(/^[A-Za-z][A-Za-z0-9+.-]*:\/\/([^/?#]*)/)?.[1];
    if (!authority || authority.includes("@")) return null;
    const url = new URL(value);
    const localHost = url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]";
    if (url.username || url.password || url.search || url.hash || url.pathname !== "/" ||
        (url.protocol !== "https:" && !(allowLocalHttp && localHost && url.protocol === "http:"))) return null;
    return url.origin;
  } catch {
    return null;
  }
}

/**
 * Verify a native WooCommerce webhook delivery without persisting its payload.
 *
 * Pass the untouched Node Buffer from the HTTP raw-body middleware when
 * available. Buffer input is copied and signed/hashed byte-for-byte; the
 * string form remains supported for existing callers and is UTF-8 encoded.
 * Never parse and re-serialize JSON before calling this policy.
 *
 * The secret must be supplied in memory by the MAC-controlled secret adapter.
 * This function verifies authenticity and tenant/store binding only. A durable
 * unique constraint on dedupeKey is still required to prevent replay and make
 * downstream processing idempotent.
 */
export function verifyWooCommerceWebhook(input, trustedStoreContext, secret) {
  try {
    const headers = readDataRecord(input, INPUT_KEYS);
    const context = readDataRecord(trustedStoreContext, CONTEXT_KEYS);
    if (!headers || !context) return { ok: false, code: "invalid_record_shape" };
    if (!isIdentifier(context.tenantId) || !isIdentifier(context.storeId) ||
        !isIdentifier(headers.deliveryId)) return { ok: false, code: "invalid_identity" };

    let rawBody;
    if (typeof headers.rawBody === "string") {
      // Enforce the byte limit before allocating an encoded copy of an
      // untrusted string. Buffer.byteLength measures UTF-8 size without
      // materializing the Buffer that HMAC verification would otherwise need.
      if (Buffer.byteLength(headers.rawBody, "utf8") > MAX_BODY_BYTES) {
        return { ok: false, code: "invalid_body" };
      }
      rawBody = Buffer.from(headers.rawBody, "utf8");
    } else if (Buffer.isBuffer(headers.rawBody)) {
      // Check the caller-owned raw body before copying it. The copy below
      // prevents later mutation of the caller's Buffer from changing the
      // bytes used for signature verification and hashing.
      if (headers.rawBody.byteLength > MAX_BODY_BYTES) {
        return { ok: false, code: "invalid_body" };
      }
      rawBody = Buffer.from(headers.rawBody);
    } else {
      return { ok: false, code: "invalid_body" };
    }

    if (typeof secret !== "string" || Buffer.byteLength(secret, "utf8") < 32 || Buffer.byteLength(secret, "utf8") > 4096) {
      return { ok: false, code: "invalid_secret" };
    }
    if (typeof headers.topic !== "string" || !ALLOWED_TOPICS.has(headers.topic)) {
      return { ok: false, code: "unsupported_topic" };
    }

    const allowedTopics = readAllowedTopics(context.allowedTopics);
    if (!allowedTopics || !allowedTopics.includes(headers.topic)) {
      return { ok: false, code: "topic_not_authorized" };
    }

    const allowLocalHttp = context.environment === "sandbox";
    if (!["development", "sandbox", "staging", "production"].includes(context.environment)) {
      return { ok: false, code: "invalid_environment" };
    }
    const expectedOrigin = normalizeHttpsOrigin(context.storeOrigin, allowLocalHttp);
    const sourceOrigin = normalizeHttpsOrigin(headers.source, allowLocalHttp);
    if (!expectedOrigin || !sourceOrigin || expectedOrigin !== sourceOrigin) {
      return { ok: false, code: "store_origin_mismatch" };
    }

    if (typeof headers.signature !== "string" || headers.signature.length > 128 ||
        !/^(?:[A-Za-z0-9+/]{43}=)$/.test(headers.signature)) {
      return { ok: false, code: "invalid_signature_format" };
    }
    const suppliedSignature = Buffer.from(headers.signature, "base64");
    if (suppliedSignature.length !== 32 || suppliedSignature.toString("base64") !== headers.signature) {
      return { ok: false, code: "invalid_signature_format" };
    }
    const expectedSignature = createHmac("sha256", secret).update(rawBody).digest();
    if (!timingSafeEqual(suppliedSignature, expectedSignature)) {
      return { ok: false, code: "signature_mismatch" };
    }

    const delivery = Object.freeze({
      tenantId: context.tenantId,
      storeId: context.storeId,
      deliveryId: headers.deliveryId,
      topic: headers.topic,
      sourceOrigin,
      dedupeKey: "woocommerce:" + createHash("sha256")
        .update(JSON.stringify([context.tenantId, context.storeId, headers.deliveryId]), "utf8")
        .digest("hex"),
      bodySha256: createHash("sha256").update(rawBody).digest("hex"),
    });
    return { ok: true, delivery };
  } catch {
    return { ok: false, code: "invalid_record_shape" };
  }
}
