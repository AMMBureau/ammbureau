import { createHash } from "node:crypto";

const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const SHA256 = /^[a-f0-9]{64}$/;
const RETENTION_SECONDS = 7 * 24 * 60 * 60;

function snapshot(input, allowed, required, code) {
  try {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error();
    const proto = Object.getPrototypeOf(input);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const keys = Reflect.ownKeys(input);
    if (keys.some(k => typeof k !== "string" || !allowed.includes(k)) ||
        required.some(k => !keys.includes(k))) throw new Error();
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}

function requireIdentifier(value) {
  return typeof value === "string" && IDENTIFIER.test(value);
}

/**
 * Build the immutable identity and retention contract for a webhook replay claim.
 * Persistence must atomically insert this record under the declared unique key.
 * This module deliberately performs no database writes or event dispatch.
 */
export function buildDeveloperWebhookReplayClaim(input) {
  const event = snapshot(input, [
    "tenantId", "providerId", "endpointId", "eventId",
    "receivedAtSeconds", "rawBody",
  ], [
    "tenantId", "providerId", "endpointId", "eventId",
    "receivedAtSeconds", "rawBody",
  ], "DEVELOPER_WEBHOOK_REPLAY_INPUT_INVALID");

  for (const field of ["tenantId", "providerId", "endpointId", "eventId"]) {
    if (!requireIdentifier(event[field])) {
      throw new TypeError("DEVELOPER_WEBHOOK_REPLAY_IDENTITY_INVALID");
    }
  }
  if (!Number.isSafeInteger(event.receivedAtSeconds) || event.receivedAtSeconds < 0 ||
      !Buffer.isBuffer(event.rawBody) || event.rawBody.byteLength > 1_048_576) {
    throw new TypeError("DEVELOPER_WEBHOOK_REPLAY_INPUT_INVALID");
  }

  const expiresAtSeconds = event.receivedAtSeconds + RETENTION_SECONDS;
  if (!Number.isSafeInteger(expiresAtSeconds) || expiresAtSeconds > 8_640_000_000_000) {
    throw new TypeError("DEVELOPER_WEBHOOK_REPLAY_EXPIRY_INVALID");
  }
  const payloadSha256 = createHash("sha256").update(event.rawBody).digest("hex");

  return Object.freeze({
    tenantId: event.tenantId,
    providerId: event.providerId,
    endpointId: event.endpointId,
    eventId: event.eventId,
    receivedAtSeconds: event.receivedAtSeconds,
    expiresAt: new Date(expiresAtSeconds * 1000),
    payloadSha256,
    claimState: "claimed",
  });
}

export function evaluateDeveloperWebhookReplayInsertResult(input) {
  const result = snapshot(input, ["inserted", "duplicateKey"], ["inserted", "duplicateKey"],
    "DEVELOPER_WEBHOOK_REPLAY_RESULT_INVALID");
  if (typeof result.inserted !== "boolean" || typeof result.duplicateKey !== "boolean" ||
      (result.inserted && result.duplicateKey)) {
    throw new TypeError("DEVELOPER_WEBHOOK_REPLAY_RESULT_INVALID");
  }
  return Object.freeze({
    acceptedForDispatch: result.inserted && !result.duplicateKey,
    reason: result.inserted ? "first_delivery_claimed" : "duplicate_delivery",
  });
}

export function getDeveloperWebhookReplayIndexSpecs() {
  return [
    {
      key: { tenantId: 1, providerId: 1, endpointId: 1, eventId: 1 },
      name: "uniq_developer_webhook_tenant_provider_endpoint_event",
      unique: true,
    },
    {
      key: { expiresAt: 1 },
      name: "ttl_developer_webhook_replay_expiry",
      expireAfterSeconds: 0,
    },
  ].map(spec => Object.freeze({ ...spec, key: Object.freeze({ ...spec.key }) }));
}
