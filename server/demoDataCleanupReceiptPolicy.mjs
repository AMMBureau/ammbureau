import { createHash } from "node:crypto";
import { computeDemoCleanupPlanFingerprint } from "./demoDataCleanupInventoryPolicy.mjs";

const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const HASH = /^[a-f0-9]{64}$/;
const STATUS_BY_ACTION = Object.freeze({
  "delete-demo-owned": new Set(["deleted", "blocked"]),
  "delete-evidence-before-metadata": new Set(["deleted", "blocked"]),
  "revoke-demo-owned": new Set(["revoked", "blocked"]),
  "cancel-demo-owned": new Set(["cancelled", "blocked"]),
  "retain-governance": new Set(["retained", "blocked"]),
  "never-delete": new Set(["retained", "blocked"]),
});
const MUTATING_SUCCESS = new Set(["deleted", "revoked", "cancelled"]);
const RECEIPT_VERSION = 1;

function snapshotRecord(value, allowed, required, code) {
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

function denseSnapshot(value, maximum, code) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new Error();
    const length = Object.getOwnPropertyDescriptor(value, "length")?.value;
    if (!Number.isSafeInteger(length) || length < 1 || length > maximum) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1) throw new Error();
    const output = [];
    for (let i = 0; i < length; i += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(i));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      output.push(descriptor.value);
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}

function canonicalTime(value) {
  if (typeof value !== "string") return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value;
}

function digest(value) {
  return createHash("sha256").update("AMMB-MAD-CLEANUP-RECEIPT-V1\0", "ascii")
    .update(JSON.stringify(value), "utf8").digest("hex");
}

/**
 * Validate and seal an append-only cleanup receipt against a previously
 * generated preview. This is a pure policy function: it does not execute
 * cleanup, persist a receipt, delete objects, revoke credentials or cancel jobs.
 */
export function buildDemoCleanupReceipt(input) {
  const request = snapshotRecord(input, [
    "tenantId", "batchId", "planFingerprint", "idempotencyKey",
    "actorId", "completedAt", "plannedTargets", "outcomes",
  ], [
    "tenantId", "batchId", "planFingerprint", "idempotencyKey",
    "actorId", "completedAt", "plannedTargets", "outcomes",
  ], "MAD_CLEANUP_RECEIPT_INPUT_INVALID");
  for (const field of ["tenantId", "batchId", "idempotencyKey", "actorId"]) {
    if (typeof request[field] !== "string" || !ID.test(request[field])) {
      throw new TypeError("MAD_CLEANUP_RECEIPT_IDENTITY_INVALID");
    }
  }
  if (typeof request.planFingerprint !== "string" || !HASH.test(request.planFingerprint) ||
      !canonicalTime(request.completedAt)) {
    throw new TypeError("MAD_CLEANUP_RECEIPT_EVIDENCE_INVALID");
  }
  const planned = denseSnapshot(request.plannedTargets, 5000, "MAD_CLEANUP_RECEIPT_PLAN_INVALID");
  const outcomes = denseSnapshot(request.outcomes, 5000, "MAD_CLEANUP_RECEIPT_OUTCOMES_INVALID");
  if (planned.length !== outcomes.length) throw new TypeError("MAD_CLEANUP_RECEIPT_COVERAGE_INCOMPLETE");

  const canonicalPlanFingerprint = computeDemoCleanupPlanFingerprint({
    tenantId: request.tenantId,
    batchId: request.batchId,
    targets: planned.map(raw => snapshotRecord(raw,
      ["model", "recordId", "action"],
      ["model", "recordId", "action"],
      "MAD_CLEANUP_RECEIPT_PLAN_INVALID")),
  });
  if (request.planFingerprint !== canonicalPlanFingerprint) {
    throw new TypeError("MAD_CLEANUP_RECEIPT_PLAN_FINGERPRINT_MISMATCH");
  }

  const planByKey = new Map();
  for (const raw of planned) {
    const target = snapshotRecord(raw, ["model", "recordId", "action"], ["model", "recordId", "action"],
      "MAD_CLEANUP_RECEIPT_PLAN_INVALID");
    if (typeof target.model !== "string" || !ID.test(target.model) ||
        typeof target.recordId !== "string" || !ID.test(target.recordId) ||
        !Object.hasOwn(STATUS_BY_ACTION, target.action)) {
      throw new TypeError("MAD_CLEANUP_RECEIPT_PLAN_INVALID");
    }
    const key = target.model + ":" + target.recordId;
    if (planByKey.has(key)) throw new TypeError("MAD_CLEANUP_RECEIPT_PLAN_DUPLICATE");
    planByKey.set(key, target);
  }

  const seen = new Set();
  const normalized = outcomes.map(raw => {
    const outcome = snapshotRecord(raw,
      ["model", "recordId", "action", "status", "evidenceRef", "reasonCode"],
      ["model", "recordId", "action", "status"],
      "MAD_CLEANUP_RECEIPT_OUTCOME_INVALID");
    if (typeof outcome.model !== "string" || !ID.test(outcome.model) ||
        typeof outcome.recordId !== "string" || !ID.test(outcome.recordId) ||
        typeof outcome.action !== "string" || !Object.hasOwn(STATUS_BY_ACTION, outcome.action) ||
        typeof outcome.status !== "string") {
      throw new TypeError("MAD_CLEANUP_RECEIPT_OUTCOME_INVALID");
    }
    const key = outcome.model + ":" + outcome.recordId;
    const plannedTarget = planByKey.get(key);
    if (!plannedTarget || seen.has(key) || plannedTarget.action !== outcome.action) {
      throw new TypeError("MAD_CLEANUP_RECEIPT_TARGET_MISMATCH");
    }
    seen.add(key);
    if (!STATUS_BY_ACTION[outcome.action]?.has(outcome.status)) {
      throw new TypeError("MAD_CLEANUP_RECEIPT_STATUS_INVALID");
    }
    if (MUTATING_SUCCESS.has(outcome.status)) {
      if (typeof outcome.evidenceRef !== "string" || !ID.test(outcome.evidenceRef)) {
        throw new TypeError("MAD_CLEANUP_RECEIPT_EVIDENCE_REQUIRED");
      }
    } else if (outcome.status === "retained") {
      if (typeof outcome.reasonCode !== "string" || !ID.test(outcome.reasonCode)) {
        throw new TypeError("MAD_CLEANUP_RECEIPT_REASON_REQUIRED");
      }
    } else if (outcome.status === "blocked") {
      if (typeof outcome.reasonCode !== "string" || !ID.test(outcome.reasonCode)) {
        throw new TypeError("MAD_CLEANUP_RECEIPT_REASON_REQUIRED");
      }
    }
    return Object.freeze({
      model: outcome.model,
      recordId: outcome.recordId,
      action: outcome.action,
      status: outcome.status,
      ...(outcome.evidenceRef ? { evidenceRef: outcome.evidenceRef } : {}),
      ...(outcome.reasonCode ? { reasonCode: outcome.reasonCode } : {}),
    });
  }).sort((a, b) => a.model.localeCompare(b.model) || a.recordId.localeCompare(b.recordId));

  if (seen.size !== planByKey.size) throw new TypeError("MAD_CLEANUP_RECEIPT_COVERAGE_INCOMPLETE");
  const receiptBody = {
    version: RECEIPT_VERSION,
    tenantId: request.tenantId,
    batchId: request.batchId,
    planFingerprint: request.planFingerprint,
    idempotencyKey: request.idempotencyKey,
    actorId: request.actorId,
    completedAt: request.completedAt,
    outcomeCount: normalized.length,
    outcomes: Object.freeze(normalized),
    appendOnly: true,
    rawPayloadsIncluded: false,
    secretsIncluded: false,
  };
  return Object.freeze({
    ...receiptBody,
    receiptHash: digest(receiptBody),
    persistenceRequired: true,
    uniqueIdempotencyConstraintRequired: true,
    mutationPerformed: false,
  });
}

export function getDemoCleanupReceiptPolicy() {
  return Object.freeze({
    version: RECEIPT_VERSION,
    appendOnly: true,
    rawPayloadsAllowed: false,
    secretsAllowed: false,
    evidenceRequiredFor: Object.freeze(["deleted", "revoked", "cancelled"]),
    retainedOutcomeRequiresReason: true,
    blockedOutcomeRequiresReason: true,
    persistenceRequired: true,
    uniqueIdempotencyConstraintRequired: true,
  });
}
