import { normalizeTenantScope } from "./tenantScope.mjs";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";
import {
  buildDeveloperWebhookReplayClaim,
} from "./developerWebhookReplayClaimPolicy.mjs";

const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const REPLAY_CLAIM_QUERY_MAX_TIME_MS = 10_000;

function snapshot(value, keys, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const own = Reflect.ownKeys(value);
    if (own.some(k => typeof k !== "string" || !keys.includes(k))) throw new Error();
    const out = Object.create(null);
    for (const key of own) {
      const d = Object.getOwnPropertyDescriptor(value, key);
      if (!d || !Object.hasOwn(d, "value") || !d.enumerable) throw new Error();
      out[key] = d.value;
    }
    return out;
  } catch {
    throw new TypeError(code);
  }
}

function isDuplicateKey(error) {
  return Boolean(error && typeof error === "object" && error.code === 11000);
}

/**
 * Atomically claim a verified webhook delivery before dispatch.
 * Caller must verify provider signature and trusted endpoint mapping first.
 * The unique compound index is the concurrency arbiter; no read-before-write
 * check is used to decide acceptance. Only the payload digest is persisted.
 */
export async function claimDeveloperWebhookDelivery(input, dependencies) {
  const args = snapshot(input, [
    "tenantScope", "providerId", "endpointId", "eventId", "receivedAtSeconds", "rawBody", "payloadRef",
  ], "DEVELOPER_WEBHOOK_CLAIM_INPUT_INVALID");
  const deps = snapshot(dependencies, [
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox", "ReplayClaim", "WebhookDeliveryOutbox",
  ], "DEVELOPER_WEBHOOK_CLAIM_DEPENDENCIES_INVALID");
  const scope = normalizeTenantScope(args.tenantScope);
  if (typeof args.providerId !== "string" || !ID.test(args.providerId) ||
      typeof args.endpointId !== "string" || !ID.test(args.endpointId) ||
      typeof args.eventId !== "string" || !ID.test(args.eventId) ||
      !Buffer.isBuffer(args.rawBody) || args.rawBody.byteLength > 1_048_576 ||
      !Number.isSafeInteger(args.receivedAtSeconds) || args.receivedAtSeconds < 0 ||
      typeof deps.runWithTenant !== "function" || !deps.ReplayClaim ||
      typeof deps.ReplayClaim.create !== "function" ||
      typeof deps.ReplayClaim.findOne !== "function" ||
      typeof args.payloadRef !== "string" || args.payloadRef.trim() !== args.payloadRef ||
      args.payloadRef.length < 1 || args.payloadRef.length > 256 ||
      !deps.WebhookDeliveryOutbox || typeof deps.WebhookDeliveryOutbox.create !== "function") {
    throw new TypeError("DEVELOPER_WEBHOOK_CLAIM_ARGUMENTS_INVALID");
  }
  const claim = buildDeveloperWebhookReplayClaim({
    tenantId: scope.tenantId,
    providerId: args.providerId,
    endpointId: args.endpointId,
    eventId: args.eventId,
    receivedAtSeconds: args.receivedAtSeconds,
    rawBody: Buffer.from(args.rawBody),
  });
  try {
    const result = await commitTenantMutation({
      tenantScope: scope,
      actorType: "application",
      action: "developer.webhook.replay_claimed",
      targetType: "DeveloperWebhookReplayClaim",
      targetId: args.eventId,
      metadata: {
        providerId: args.providerId,
        endpointId: args.endpointId,
        eventId: args.eventId,
        payloadSha256: claim.payloadSha256,
        expiresAt: claim.expiresAt.toISOString(),
      },
      notifications: [],
      webhookOutboxRecords: [{
        deliveryId: scope.tenantId + ":" + args.providerId + ":" + args.endpointId + ":" + args.eventId,
        providerId: args.providerId,
        endpointId: args.endpointId,
        eventId: args.eventId,
        payloadRef: args.payloadRef,
        availableAtSeconds: args.receivedAtSeconds,
        maxAttempts: 8,
      }],
      mutate: async ({ session, tenantId }) => {
        const [created] = await deps.ReplayClaim.create([{
          tenantId,
          providerId: claim.providerId,
          endpointId: claim.endpointId,
          eventId: claim.eventId,
          receivedAt: new Date(claim.receivedAtSeconds * 1000),
          expiresAt: claim.expiresAt,
          payloadSha256: claim.payloadSha256,
          claimState: "claimed",
        }], { session });
        return Object.freeze({
          claimId: String(created._id),
          eventId: claim.eventId,
          payloadSha256: claim.payloadSha256,
        });
      },
    }, {
      connection: deps.connection,
      runWithTenant: deps.runWithTenant,
      AuditLog: deps.AuditLog,
      NotificationOutbox: deps.NotificationOutbox,
      WebhookDeliveryOutbox: deps.WebhookDeliveryOutbox,
    });
    return Object.freeze({ accepted: true, duplicate: false, ...result });
  } catch (error) {
    if (!isDuplicateKey(error)) throw error;
    const existing = await deps.runWithTenant(scope, () => {
      const query = deps.ReplayClaim.findOne({
        tenantId: scope.tenantId,
        providerId: args.providerId,
        endpointId: args.endpointId,
        eventId: args.eventId,
      });
      if (!query || typeof query.maxTimeMS !== "function") {
        throw new TypeError("DEVELOPER_WEBHOOK_REPLAY_QUERY_ADAPTER_INVALID");
      }
      return query.maxTimeMS(REPLAY_CLAIM_QUERY_MAX_TIME_MS);
    });
    if (!existing) throw error;
    if (existing.payloadSha256 !== claim.payloadSha256) {
      throw new Error("DEVELOPER_WEBHOOK_EVENT_ID_COLLISION");
    }
    return Object.freeze({
      accepted: true,
      duplicate: true,
      eventId: args.eventId,
      payloadSha256: claim.payloadSha256,
    });
  }
}
