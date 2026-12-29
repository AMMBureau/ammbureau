import { createHmac, timingSafeEqual } from "node:crypto";

const KEY_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const HEX_SHA256 = /^[a-f0-9]{64}$/;
const DEFAULT_TOLERANCE_SECONDS = 300;

function readRecord(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key)) ||
        required.some(key => !keys.includes(key))) throw new Error();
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

function isByteArray(value) {
  return Buffer.isBuffer(value) || (
    value instanceof Uint8Array &&
    Object.getPrototypeOf(value) === Uint8Array.prototype
  );
}

/**
 * Verify a provider-neutral webhook signature over the exact raw request bytes.
 * The caller must resolve the selected key from a write-only vault and atomically
 * claim the event ID in durable storage before dispatching the event.
 */
export function verifyDeveloperWebhookSignature(input) {
  const request = readRecord(input, [
    "keyId", "expectedKeyId", "timestamp", "signature", "rawBody",
    "signingKey", "nowSeconds", "toleranceSeconds",
  ], [
    "keyId", "expectedKeyId", "timestamp", "signature", "rawBody",
    "signingKey", "nowSeconds",
  ], "DEVELOPER_WEBHOOK_INPUT_INVALID");

  if (typeof request.keyId !== "string" || !KEY_ID.test(request.keyId) ||
      typeof request.expectedKeyId !== "string" || !KEY_ID.test(request.expectedKeyId) ||
      !Number.isSafeInteger(request.timestamp) || request.timestamp < 0 ||
      typeof request.signature !== "string" || !HEX_SHA256.test(request.signature) ||
      !isByteArray(request.rawBody) || request.rawBody.byteLength > 1_048_576 ||
      !isByteArray(request.signingKey) || request.signingKey.byteLength < 32 ||
      !Number.isSafeInteger(request.nowSeconds) || request.nowSeconds < 0) {
    throw new TypeError("DEVELOPER_WEBHOOK_INPUT_INVALID");
  }
  const tolerance = request.toleranceSeconds === undefined
    ? DEFAULT_TOLERANCE_SECONDS : request.toleranceSeconds;
  if (!Number.isSafeInteger(tolerance) || tolerance < 1 || tolerance > 900) {
    throw new TypeError("DEVELOPER_WEBHOOK_TOLERANCE_INVALID");
  }

  if (request.keyId !== request.expectedKeyId) {
    return Object.freeze({ accepted: false, reason: "key_id_mismatch" });
  }
  const age = request.nowSeconds - request.timestamp;
  if (age > tolerance) {
    return Object.freeze({ accepted: false, reason: "timestamp_expired" });
  }
  if (age < -tolerance) {
    return Object.freeze({ accepted: false, reason: "timestamp_in_future" });
  }

  const signedBytes = Buffer.concat([
    Buffer.from(String(request.timestamp), "ascii"),
    Buffer.from(".", "ascii"),
    Buffer.from(request.rawBody),
  ]);
  const expected = createHmac("sha256", Buffer.from(request.signingKey))
    .update(signedBytes)
    .digest();
  const supplied = Buffer.from(request.signature, "hex");
  const signatureValid = timingSafeEqual(expected, supplied);
  return Object.freeze({
    accepted: signatureValid,
    reason: signatureValid ? "signature_valid" : "signature_invalid",
  });
}

export function createDeveloperWebhookSignature({ timestamp, rawBody, signingKey }) {
  if (!Number.isSafeInteger(timestamp) || timestamp < 0 ||
      !isByteArray(rawBody) || rawBody.byteLength > 1_048_576 ||
      !isByteArray(signingKey) || signingKey.byteLength < 32) {
    throw new TypeError("DEVELOPER_WEBHOOK_SIGNING_INPUT_INVALID");
  }
  return createHmac("sha256", Buffer.from(signingKey))
    .update(Buffer.concat([
      Buffer.from(String(timestamp), "ascii"),
      Buffer.from(".", "ascii"),
      Buffer.from(rawBody),
    ]))
    .digest("hex");
}
