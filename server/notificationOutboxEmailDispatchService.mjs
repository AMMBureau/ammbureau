import { randomBytes } from "node:crypto";

const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const DEFAULT_OPERATION_TIMEOUT_MS = 10_000;
const MAX_OPERATION_TIMEOUT_MS = 30_000;

async function runWithDeadline(operation, timeoutMs, timeoutCode, callerSignal) {
  const controller = new AbortController();
  let timer;
  let removeCallerAbort = () => {};
  const deadline = new Promise((resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort(new Error(timeoutCode));
      reject(new Error(timeoutCode));
    }, timeoutMs);
  });
  const callerCancellation = callerSignal
    ? new Promise((resolve, reject) => {
        const abort = () => {
          const reason = callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
          controller.abort(reason);
          reject(reason);
        };
        callerSignal.addEventListener("abort", abort, { once: true });
        removeCallerAbort = () => callerSignal.removeEventListener("abort", abort);
        if (callerSignal.aborted) abort();
      })
    : null;
  try {
    const operations = [Promise.resolve().then(() => operation(controller.signal)), deadline];
    if (callerCancellation) operations.push(callerCancellation);
    return await Promise.race([
      Promise.resolve().then(() => {
        if (callerSignal?.aborted) {
          throw callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
        }
        return operation(controller.signal);
      }),
      deadline,
      ...(callerCancellation ? [callerCancellation] : []),
    ]);
  } finally {
    clearTimeout(timer);
    removeCallerAbort();
  }
}

function snapshot(value, allowed, code, required = allowed) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some((key) => typeof key !== "string" || !allowed.includes(key)) ||
        required.some((key) => !keys.includes(key))) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      output[key] = descriptor.value;
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}

function canonicalDate(value, code) {
  if (typeof value !== "string") throw new TypeError(code);
  const ms = Date.parse(value);
  if (!Number.isFinite(ms) || new Date(ms).toISOString() !== value) throw new TypeError(code);
  return value;
}

function normalizeMessage(value) {
  const message = snapshot(value, ["recipient", "subject", "text", "idempotencyKey"], "OUTBOX_EMAIL_MESSAGE_INVALID");
  if (typeof message.recipient !== "string" || message.recipient.length > 320 ||
      !EMAIL.test(message.recipient) ||
      typeof message.subject !== "string" || message.subject.trim() !== message.subject ||
      message.subject.length < 1 || message.subject.length > 200 ||
      typeof message.text !== "string" || message.text.length < 1 || message.text.length > 20_000 ||
      typeof message.idempotencyKey !== "string" || message.idempotencyKey.trim() !== message.idempotencyKey || message.idempotencyKey.length < 1 || message.idempotencyKey.length > 180) {
    throw new TypeError("OUTBOX_EMAIL_MESSAGE_INVALID");
  }
  return Object.freeze({
    to: message.recipient,
    subject: message.subject,
    text: message.text,
    idempotencyKey: message.idempotencyKey,
  });
}

/**
 * Claim, deliver and complete one outbox email using a provider's durable
 * idempotency key. The provider must guarantee that repeated sends with the
 * same key do not create duplicate deliveries. The outbox transition service
 * owns tenant authorization, transaction, lease and audit persistence.
 */
export async function dispatchNotificationOutboxEmail(input, dependencies) {
  const args = snapshot(input, [
    "tenantScope", "workerId", "recordId", "expectedVersion", "claimAt", "finishAt",
    "leaseMs", "maxAttempts", "baseDelayMs", "maxDelayMs", "operationTimeoutMs", "signal",
  ], "OUTBOX_DISPATCH_INPUT_INVALID", [
    "tenantScope", "workerId", "recordId", "expectedVersion", "claimAt", "finishAt",
  ]);
  const deps = snapshot(dependencies, [
    "transition", "loadEmailMessage", "sendEmail", "providerSupportsIdempotency",
  ], "OUTBOX_DISPATCH_DEPENDENCIES_INVALID");
  if ((args.signal !== undefined && !(args.signal instanceof AbortSignal)) ||
      typeof args.workerId !== "string" || args.workerId.trim() !== args.workerId ||
      args.workerId.length < 1 || args.workerId.length > 128 ||
      typeof args.recordId !== "string" || !OBJECT_ID.test(args.recordId) ||
      !Number.isSafeInteger(args.expectedVersion) || args.expectedVersion < 0 ||
      typeof deps.transition !== "function" || typeof deps.loadEmailMessage !== "function" ||
      typeof deps.sendEmail !== "function" || deps.providerSupportsIdempotency !== true) {
    throw new TypeError("OUTBOX_DISPATCH_ARGUMENTS_INVALID");
  }
  const operationTimeoutMs = args.operationTimeoutMs ?? DEFAULT_OPERATION_TIMEOUT_MS;
  if (!Number.isSafeInteger(operationTimeoutMs) || operationTimeoutMs < 1 || operationTimeoutMs > MAX_OPERATION_TIMEOUT_MS) {
    throw new TypeError("OUTBOX_DISPATCH_TIMEOUT_INVALID");
  }
  if (args.signal?.aborted) {
    throw args.signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  }
  const claimAt = canonicalDate(args.claimAt, "OUTBOX_DISPATCH_CLAIM_TIME_INVALID");
  const finishAt = canonicalDate(args.finishAt, "OUTBOX_DISPATCH_FINISH_TIME_INVALID");
  const leaseToken = randomBytes(32).toString("base64url");
  const common = {
    tenantScope: args.tenantScope,
    workerId: args.workerId,
    recordId: args.recordId,
    leaseToken,
    ...(args.leaseMs === undefined ? {} : { leaseMs: args.leaseMs }),
    ...(args.maxAttempts === undefined ? {} : { maxAttempts: args.maxAttempts }),
    ...(args.baseDelayMs === undefined ? {} : { baseDelayMs: args.baseDelayMs }),
    ...(args.maxDelayMs === undefined ? {} : { maxDelayMs: args.maxDelayMs }),
  };

  const claimed = await deps.transition({
    ...common, expectedVersion: args.expectedVersion, command: "claim", now: claimAt,
  });
  if (!claimed || claimed.emailStatus !== "processing" ||
      !Number.isSafeInteger(claimed.version) || claimed.version < 0) {
    throw new Error("OUTBOX_DISPATCH_CLAIM_RESULT_INVALID");
  }

  let message;
  try {
    const loaded = await runWithDeadline(
      (signal) => deps.loadEmailMessage({ tenantScope: args.tenantScope, recordId: args.recordId }, { signal }),
      operationTimeoutMs,
      "OUTBOX_MESSAGE_LOAD_TIMEOUT",
      args.signal,
    );
    message = normalizeMessage(loaded);
    if (args.signal?.aborted) {
      throw args.signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
    }
    const sent = await runWithDeadline(
      (signal) => deps.sendEmail(message, { signal }),
      operationTimeoutMs,
      "OUTBOX_PROVIDER_SEND_TIMEOUT",
      args.signal,
    );
    if (sent !== true) throw new Error("OUTBOX_PROVIDER_DELIVERY_UNCONFIRMED");
  } catch {
    try {
      const failed = await deps.transition({
        ...common,
        expectedVersion: claimed.version,
        command: "fail",
        errorCode: "PROVIDER_DELIVERY_FAILED",
        now: finishAt,
      });
      if (!failed || failed.emailStatus !== "failed") throw new Error();
    } catch {
      throw new Error("OUTBOX_DELIVERY_FAILURE_REQUIRES_RECONCILIATION");
    }
    return Object.freeze({ delivered: false, retryScheduled: true });
  }

  try {
    const completed = await deps.transition({
      ...common, expectedVersion: claimed.version, command: "complete", now: finishAt,
    });
    if (!completed || completed.emailStatus !== "sent") throw new Error();
    return Object.freeze({ delivered: true, retryScheduled: false });
  } catch {
    // Provider idempotency is the recovery mechanism for a send that succeeded
    // but whose durable completion transition did not commit.
    throw new Error("OUTBOX_DELIVERY_COMPLETION_PENDING_PROVIDER_IDEMPOTENCY_REQUIRED");
  }
}
