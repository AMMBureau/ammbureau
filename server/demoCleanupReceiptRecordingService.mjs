import { buildDemoCleanupReceipt } from "./demoDataCleanupReceiptPolicy.mjs";
import { computeDemoCleanupPlanFingerprint } from "./demoDataCleanupInventoryPolicy.mjs";
import { normalizeTenantScope } from "./tenantScope.mjs";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";

const INPUT_KEYS = [
  "tenantScope", "actorId", "batchId", "idempotencyKey", "completedAt",
  "plannedTargets", "outcomes", "signal",
];
const REQUIRED_INPUT_KEYS = INPUT_KEYS.filter(key => key !== "signal");
const DEPENDENCY_KEYS = [
  "connection", "runWithTenant", "AuditLog", "NotificationOutbox", "DemoCleanupReceipt",
];
const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const MAD_RECEIPT_QUERY_MAX_TIME_MS = 10_000;

function snapshotRecord(value, keys, code, requiredKeys = keys) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const ownKeys = Reflect.ownKeys(value);
    if (ownKeys.some(key => typeof key !== "string" || !keys.includes(key)) ||
        requiredKeys.some(key => !ownKeys.includes(key))) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      if (!ownKeys.includes(key)) continue;
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      Object.defineProperty(output, key, { value: descriptor.value, enumerable: true });
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}

/**
 * Persist a policy-validated, immutable MAD cleanup receipt and its audit event
 * in one tenant transaction. This records outcomes only; it never deletes
 * records or objects, revokes credentials, or cancels delivery jobs.
 *
 * tenantScope and actorId must come from authenticated server context.
 */
export async function recordDemoCleanupReceipt(input, dependencies) {
  const args = snapshotRecord(input, INPUT_KEYS, "MAD_CLEANUP_RECEIPT_SERVICE_INPUT_INVALID", REQUIRED_INPUT_KEYS);
  const deps = snapshotRecord(dependencies, DEPENDENCY_KEYS, "MAD_CLEANUP_RECEIPT_SERVICE_DEPENDENCIES_INVALID");
  if (typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      (args.signal !== undefined && !(args.signal instanceof AbortSignal)) ||
      typeof deps.DemoCleanupReceipt?.findOne !== "function" ||
      typeof deps.DemoCleanupReceipt?.prototype?.save !== "function") {
    throw new TypeError("MAD_CLEANUP_RECEIPT_SERVICE_ARGUMENTS_INVALID");
  }

  if (args.signal?.aborted) throw args.signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  const tenantId = normalizeTenantScope(args.tenantScope).tenantId;
  const planFingerprint = computeDemoCleanupPlanFingerprint({
    tenantId,
    batchId: args.batchId,
    targets: args.plannedTargets,
  });
  const receipt = buildDemoCleanupReceipt({
    tenantId,
    batchId: args.batchId,
    planFingerprint,
    idempotencyKey: args.idempotencyKey,
    actorId: args.actorId,
    completedAt: args.completedAt,
    plannedTargets: args.plannedTargets,
    outcomes: args.outcomes,
  });
  return persistReceipt(receipt, args, deps);
}

async function persistReceipt(receipt, args, deps) {
  // The canonical fingerprint is recomputed by buildDemoCleanupReceipt; pass it
  // explicitly at the service boundary to avoid trusting a caller hash.
  return commitTenantMutation({
    tenantScope: args.tenantScope,
    actorType: "user",
    actorId: args.actorId,
    action: "system.demo_cleanup.receipt_recorded",
    targetType: "DemoCleanupReceipt",
    targetId: args.idempotencyKey,
    metadata: {
      batchId: args.batchId,
      receiptHash: receipt.receiptHash,
      outcomeCount: receipt.outcomeCount,
      mode: "receipt_only_no_cleanup_execution",
    },
    notifications: [],
    signal: args.signal,
    mutate: async ({ session, tenantId, actorId }) => {
      const filter = { tenantId, idempotencyKey: receipt.idempotencyKey };
      const receiptQuery = deps.DemoCleanupReceipt.findOne(filter);
      if (!receiptQuery || typeof receiptQuery.select !== "function" || typeof receiptQuery.maxTimeMS !== "function") {
        throw new TypeError("MAD_CLEANUP_RECEIPT_QUERY_ADAPTER_INVALID");
      }
      const projectedReceiptQuery = receiptQuery.select({ tenantId: 1, idempotencyKey: 1, receiptHash: 1 });
      const boundedReceiptQuery = projectedReceiptQuery.maxTimeMS(MAD_RECEIPT_QUERY_MAX_TIME_MS);
      if (!boundedReceiptQuery || typeof boundedReceiptQuery.lean !== "function") {
        throw new TypeError("MAD_CLEANUP_RECEIPT_QUERY_ADAPTER_INVALID");
      }
      const leanReceiptQuery = boundedReceiptQuery.lean();
      if (!leanReceiptQuery || typeof leanReceiptQuery.session !== "function") {
        throw new TypeError("MAD_CLEANUP_RECEIPT_QUERY_ADAPTER_INVALID");
      }
      const existing = await leanReceiptQuery.session(session);
      if (existing) {
        if (existing.receiptHash !== receipt.receiptHash) {
          throw new Error("MAD_CLEANUP_RECEIPT_IDEMPOTENCY_CONFLICT");
        }
        return Object.freeze({
          persisted: true, duplicate: true, receiptHash: receipt.receiptHash,
          outcomeCount: receipt.outcomeCount, cleanupExecuted: false,
        });
      }
      const document = new deps.DemoCleanupReceipt({
        tenantId,
        receiptVersion: receipt.version,
        batchId: receipt.batchId,
        idempotencyKey: receipt.idempotencyKey,
        planFingerprint: receipt.planFingerprint,
        receiptHash: receipt.receiptHash,
        actorId,
        completedAt: new Date(receipt.completedAt),
        outcomeCount: receipt.outcomeCount,
        outcomes: receipt.outcomes.map(item => ({ ...item })),
        appendOnly: true,
        rawPayloadsIncluded: false,
        secretsIncluded: false,
      });
      await document.save({ session });
      return Object.freeze({
        persisted: true, duplicate: false, receiptHash: receipt.receiptHash,
        outcomeCount: receipt.outcomeCount, cleanupExecuted: false,
      });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
