import { evaluateDeveloperWebhookDeliveryTransition } from "./developerWebhookDeliveryLifecyclePolicy.mjs";

const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const MAX_PAYLOAD_BYTES = 1_048_576;
const DEFAULT_TRANSPORT_TIMEOUT_MS = 10_000;
const MAX_TRANSPORT_TIMEOUT_MS = 30_000;
const DEFAULT_PAYLOAD_LOAD_TIMEOUT_MS = 10_000;
const MAX_PAYLOAD_LOAD_TIMEOUT_MS = 30_000;
const DEFAULT_REPOSITORY_TIMEOUT_MS = 10_000;
const MAX_REPOSITORY_TIMEOUT_MS = 30_000;

async function withOperationDeadline(operation, timeoutMs, timeoutCode) {
  const controller = new AbortController();
  let timeoutHandle;
  const timeout = new Promise((_, reject) => {
    timeoutHandle = setTimeout(() => {
      controller.abort();
      reject(Object.assign(new Error(timeoutCode), { retryable: true }));
    }, timeoutMs);
  });
  try {
    return await Promise.race([
      Promise.resolve().then(() => operation(controller.signal)),
      timeout,
    ]);
  } finally {
    clearTimeout(timeoutHandle);
  }
}

function plain(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function record(value, allowed, code) {
  try {
    if (!plain(value)) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key))) throw new Error();
    const out = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      out[key] = descriptor.value;
    }
    return out;
  } catch {
    throw new TypeError(code);
  }
}

/**
 * Process at most one due webhook delivery.
 *
 * Repository contract: claimDue must atomically compare state/due-time/lease,
 * increment attempts and persist a bounded lease before returning a record.
 * finish/fail must compare tenant, delivery, lease token and attempt count.
 * Transport must resolve providerId+endpointId from trusted server-side config,
 * sign requests and enforce destination allow-lists; this service never accepts
 * a caller-supplied URL or logs payload bytes.
 */
export async function runDeveloperWebhookDeliveryOnce(input, dependencies) {
  const args = record(input, ["nowSeconds", "transportTimeoutMs", "payloadLoadTimeoutMs", "repositoryTimeoutMs"], "WEBHOOK_WORKER_INPUT_INVALID");
  const deps = record(dependencies, [
    "repository", "payloadStore", "transport", "clock",
  ], "WEBHOOK_WORKER_DEPENDENCIES_INVALID");
  const transportTimeoutMs = args.transportTimeoutMs ?? DEFAULT_TRANSPORT_TIMEOUT_MS;
  const payloadLoadTimeoutMs = args.payloadLoadTimeoutMs ?? DEFAULT_PAYLOAD_LOAD_TIMEOUT_MS;
  const repositoryTimeoutMs = args.repositoryTimeoutMs ?? DEFAULT_REPOSITORY_TIMEOUT_MS;
  if (!Number.isSafeInteger(transportTimeoutMs) || transportTimeoutMs < 1 || transportTimeoutMs > MAX_TRANSPORT_TIMEOUT_MS ||
      !Number.isSafeInteger(payloadLoadTimeoutMs) || payloadLoadTimeoutMs < 1 || payloadLoadTimeoutMs > MAX_PAYLOAD_LOAD_TIMEOUT_MS ||
      !Number.isSafeInteger(repositoryTimeoutMs) || repositoryTimeoutMs < 1 || repositoryTimeoutMs > MAX_REPOSITORY_TIMEOUT_MS) {
    throw new TypeError("WEBHOOK_WORKER_INPUT_INVALID");
  }
  if (!Number.isSafeInteger(args.nowSeconds) || args.nowSeconds < 0 ||
      !deps.repository || typeof deps.repository.claimDue !== "function" ||
      typeof deps.repository.finish !== "function" || typeof deps.repository.fail !== "function" ||
      !deps.payloadStore || typeof deps.payloadStore.get !== "function" ||
      !deps.transport || typeof deps.transport.sendSigned !== "function") {
    throw new TypeError("WEBHOOK_WORKER_DEPENDENCIES_INVALID");
  }

  // Repository adapters must honor AbortSignal and implement claimDue as an
  // atomic state/due-time/lease compare-and-set. If the result times out, the
  // commit outcome is unknown; the bounded lease is recovered by the normal
  // lease-expiry path rather than issuing a speculative second claim.
  const claimed = await withOperationDeadline(
    signal => deps.repository.claimDue({
      nowSeconds: args.nowSeconds,
      leaseSeconds: 60,
      signal,
    }),
    repositoryTimeoutMs,
    "repository_claim_timeout",
  );
  if (claimed === null) return Object.freeze({ processed: false, reason: "no_due_delivery" });

  const delivery = record(claimed, [
    "tenantId", "deliveryId", "providerId", "endpointId", "eventId",
    "payloadRef", "attemptCount", "maxAttempts", "leaseToken", "leaseUntilSeconds",
  ], "WEBHOOK_WORKER_CLAIM_INVALID");
  if (typeof delivery.tenantId !== "string" || !ID.test(delivery.tenantId) ||
      typeof delivery.deliveryId !== "string" || !ID.test(delivery.deliveryId) ||
      typeof delivery.providerId !== "string" || !ID.test(delivery.providerId) ||
      typeof delivery.endpointId !== "string" || !ID.test(delivery.endpointId) ||
      typeof delivery.eventId !== "string" || !ID.test(delivery.eventId) ||
      typeof delivery.payloadRef !== "string" || delivery.payloadRef.length < 1 || delivery.payloadRef.length > 256 ||
      typeof delivery.leaseToken !== "string" || delivery.leaseToken.length < 16 || delivery.leaseToken.length > 256 ||
      !Number.isSafeInteger(delivery.attemptCount) || delivery.attemptCount < 1 ||
      !Number.isSafeInteger(delivery.maxAttempts) || delivery.maxAttempts < delivery.attemptCount ||
      !Number.isSafeInteger(delivery.leaseUntilSeconds) || delivery.leaseUntilSeconds <= args.nowSeconds) {
    throw new TypeError("WEBHOOK_WORKER_CLAIM_INVALID");
  }

  const cas = Object.freeze({
    tenantId: delivery.tenantId,
    deliveryId: delivery.deliveryId,
    leaseToken: delivery.leaseToken,
    expectedAttemptCount: delivery.attemptCount,
    expectedState: "processing",
  });

  let response;
  try {
    const payload = await withOperationDeadline(
      signal => deps.payloadStore.get({
        tenantId: delivery.tenantId,
        payloadRef: delivery.payloadRef,
        signal,
      }),
      payloadLoadTimeoutMs,
      "payload_store_timeout",
    );
    if (!(Buffer.isBuffer(payload) || typeof payload === "string" || payload instanceof Uint8Array)) {
      throw Object.assign(new Error("payload_unavailable"), { retryable: false });
    }
    const payloadBytes = Buffer.isBuffer(payload) || payload instanceof Uint8Array
      ? payload.byteLength
      : Buffer.byteLength(payload, "utf8");
    if (!Number.isSafeInteger(payloadBytes) || payloadBytes > MAX_PAYLOAD_BYTES) {
      throw Object.assign(new Error("payload_size_limit_exceeded"), { retryable: false });
    }
    const controller = new AbortController();
    let timeoutHandle;
    const timeout = new Promise((_, reject) => {
      timeoutHandle = setTimeout(() => {
        controller.abort();
        reject(Object.assign(new Error("provider_transport_timeout"), { retryable: true }));
      }, transportTimeoutMs);
    });
    try {
      response = await Promise.race([
        deps.transport.sendSigned({
          providerId: delivery.providerId,
          endpointId: delivery.endpointId,
          eventId: delivery.eventId,
          payload,
          idempotencyKey: delivery.tenantId + ":" + delivery.deliveryId,
          signal: controller.signal,
        }),
        timeout,
      ]);
    } finally {
      clearTimeout(timeoutHandle);
    }
    if (!Number.isInteger(response?.status) || response.status < 100 || response.status > 599) {
      throw Object.assign(new Error("provider_response_invalid"), { retryable: false });
    }
    if (response.status < 200 || response.status >= 300) {
      const retryable = response.status === 408 || response.status === 425 ||
        response.status === 429 || response.status >= 500;
      throw Object.assign(new Error("provider_http_" + response.status), { retryable });
    }
  } catch (error) {
    const retryable = error?.retryable === true;
    const transition = evaluateDeveloperWebhookDeliveryTransition({
      tenantId: delivery.tenantId,
      deliveryId: delivery.deliveryId,
      state: "processing",
      attemptCount: delivery.attemptCount,
      maxAttempts: delivery.maxAttempts,
      nowSeconds: args.nowSeconds,
      leaseUntilSeconds: delivery.leaseUntilSeconds,
      nextAttemptAtSeconds: null,
      outcome: retryable ? "retryable_failure" : "permanent_failure",
    });
    const updated = await withOperationDeadline(
      signal => deps.repository.fail({
        ...cas,
        nextState: transition.nextState,
        nextAttemptAtSeconds: transition.nextAttemptAtSeconds ?? null,
        reasonCode: retryable ? "provider_retryable_failure" : "provider_permanent_failure",
        signal,
      }),
      repositoryTimeoutMs,
      "repository_failure_persistence_timeout",
    );
    return Object.freeze({
      processed: true,
      delivered: false,
      state: transition.nextState,
      persisted: updated === true,
    });
  }

  // Completion persistence is deliberately outside the transport catch. If
  // finish fails after a successful remote send, do not mark the delivery as a
  // provider failure and schedule a duplicate immediately; let lease recovery
  // and the stable idempotency key reconcile the uncertain completion.
  const completed = await withOperationDeadline(
    signal => deps.repository.finish({
      ...cas,
      completedAtSeconds: args.nowSeconds,
      responseStatus: response.status,
      signal,
    }),
    repositoryTimeoutMs,
    "repository_completion_timeout",
  );
  return Object.freeze({ processed: true, delivered: completed === true });
}
