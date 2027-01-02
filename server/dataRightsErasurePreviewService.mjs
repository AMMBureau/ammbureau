import { commitTenantMutation } from "./tenantMutationTransaction.mjs";

const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const CATEGORY_ACTIONS = new Set(["erase", "anonymize", "retain", "manual_review"]);
const COUNT_COVERAGE = new Set(["database_count", "database_count_metadata_only", "not_integrated", "unknown"]);
const MAX_CATEGORIES = 64;
const MAX_HOLDS = 100;
const MAX_BLOCKERS = 100;
const ERASURE_PREVIEW_QUERY_MAX_TIME_MS = 10_000;
const ERASURE_PREVIEW_INVENTORY_TIMEOUT_MS = 10_000;
const ERASURE_PREVIEW_INVENTORY_TIMEOUT_MAX_MS = 30_000;

async function collectInventoryWithDeadline(collector, context, timeoutMs, callerSignal) {
  const controller = new AbortController();
  const timeoutError = new Error("ERASURE_PREVIEW_INVENTORY_TIMEOUT");
  let timedOut = false;
  let timer;
  let removeCallerAbort = () => {};
  if (callerSignal?.aborted) {
    throw callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  }
  const operation = Promise.resolve().then(() => collector({ ...context, signal: controller.signal }));
  const deadline = new Promise((resolve, reject) => {
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort(timeoutError);
      reject(timeoutError);
    }, timeoutMs);
  });
  const callerAbort = new Promise((resolve, reject) => {
    if (!callerSignal) return;
    const onAbort = () => {
      const reason = callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
      controller.abort(reason);
      reject(reason);
    };
    callerSignal.addEventListener("abort", onAbort, { once: true });
    removeCallerAbort = () => callerSignal.removeEventListener("abort", onAbort);
    if (callerSignal.aborted) onAbort();
  });
  try {
    return await Promise.race([operation, deadline, callerAbort]);
  } catch (error) {
    if (timedOut) throw timeoutError;
    throw error;
  } finally {
    clearTimeout(timer);
    removeCallerAbort();
  }
}

function snapshotRecord(value, allowed, code, required = allowed) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some((key) => typeof key !== "string" || !allowed.includes(key)) ||
        required.some((key) => !keys.includes(key))) throw new Error();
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
function snapshotArray(value, maximum, code) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new Error();
    const length = Object.getOwnPropertyDescriptor(value, "length")?.value;
    if (!Number.isSafeInteger(length) || length < 0 || length > maximum) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1 || keys.some((key) => key !== "length" &&
        (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) throw new Error();
    const result = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      result.push(descriptor.value);
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}
function canonicalDate(value) {
  if (typeof value !== "string") throw new TypeError("ERASURE_PREVIEW_NOW_INVALID");
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds) || new Date(milliseconds).toISOString() !== value) {
    throw new TypeError("ERASURE_PREVIEW_NOW_INVALID");
  }
  return new Date(milliseconds);
}
function requireText(value, maximum, code) {
  if (typeof value !== "string" || value.trim() !== value || value.length < 1 || value.length > maximum) {
    throw new TypeError(code);
  }
  return value;
}
function normalizeCategory(value) {
  const item = snapshotRecord(value,
    ["key", "label", "count", "countCoverage", "source", "status", "sharedData", "proposedAction", "policyBasis"],
    "ERASURE_PREVIEW_CATEGORY_INVALID", ["key", "countCoverage", "sharedData", "proposedAction"]);
  const key = requireText(item.key, 80, "ERASURE_PREVIEW_CATEGORY_KEY_INVALID");
  if (!COUNT_COVERAGE.has(item.countCoverage) || typeof item.sharedData !== "boolean" ||
      !CATEGORY_ACTIONS.has(item.proposedAction) ||
      (item.count !== undefined && item.count !== null && (!Number.isSafeInteger(item.count) || item.count < 0))) {
    throw new TypeError("ERASURE_PREVIEW_CATEGORY_INVALID");
  }
  const result = {
    key,
    countCoverage: item.countCoverage,
    sharedData: item.sharedData,
    proposedAction: item.proposedAction,
    policyBasis: "Policy not approved; action is pending legal/privacy review.",
  };
  if (item.label !== undefined) result.label = requireText(item.label, 160, "ERASURE_PREVIEW_CATEGORY_LABEL_INVALID");
  if (item.count !== undefined) result.count = item.count;
  if (item.source !== undefined) result.source = requireText(item.source, 200, "ERASURE_PREVIEW_CATEGORY_SOURCE_INVALID");
  if (item.status !== undefined) result.status = requireText(item.status, 80, "ERASURE_PREVIEW_CATEGORY_STATUS_INVALID");
  return Object.freeze(result);
}

/**
 * Create an immutable-in-scope, tenant-scoped erasure preview and audit record.
 * This deliberately never executes export, deletion, anonymization or retention.
 * Inventory is obtained only from a trusted server dependency, never the caller.
 */
export async function createErasurePreview(input, dependencies) {
  const args = snapshotRecord(input,
    ["tenantScope", "actorId", "requestId", "now", "signal"],
    "ERASURE_PREVIEW_INPUT_INVALID",
    ["tenantScope", "actorId", "requestId", "now"]);
  const deps = snapshotRecord(dependencies, [
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox",
    "DataRightsRequest", "ErasureLegalHold", "ErasurePlan",
    "authorizeErasurePreview", "collectErasureInventory", "inventoryTimeoutMs",
  ], "ERASURE_PREVIEW_DEPENDENCIES_INVALID", [
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox",
    "DataRightsRequest", "ErasureLegalHold", "ErasurePlan",
    "authorizeErasurePreview", "collectErasureInventory",
  ]);
  if (typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      typeof args.requestId !== "string" || !OBJECT_ID.test(args.requestId) ||
      typeof deps.DataRightsRequest?.findOne !== "function" ||
      typeof deps.ErasureLegalHold?.find !== "function" ||
      typeof deps.ErasurePlan?.create !== "function" ||
      typeof deps.authorizeErasurePreview !== "function" ||
      typeof deps.collectErasureInventory !== "function" ||
      (args.signal !== undefined && !(args.signal instanceof AbortSignal)) ||
      (deps.inventoryTimeoutMs !== undefined &&
        (!Number.isSafeInteger(deps.inventoryTimeoutMs) || deps.inventoryTimeoutMs < 1 ||
          deps.inventoryTimeoutMs > ERASURE_PREVIEW_INVENTORY_TIMEOUT_MAX_MS))) {
    throw new TypeError("ERASURE_PREVIEW_ARGUMENTS_INVALID");
  }
  const now = canonicalDate(args.now);
  return commitTenantMutation({
    tenantScope: args.tenantScope,
    actorId: args.actorId,
    action: "data_rights.erasure.preview_created",
    targetType: "ErasurePlan",
    targetId: args.requestId,
    metadata: { requestId: args.requestId, executionEnabled: false },
    notifications: [],
    signal: args.signal,
    mutate: async ({ session, tenantId, actorId }) => {
      const requestQuery = deps.DataRightsRequest.findOne({
        _id: args.requestId, tenantId,
      });
      if (!requestQuery || typeof requestQuery.maxTimeMS !== "function") {
        throw new TypeError("ERASURE_PREVIEW_QUERY_ADAPTER_INVALID");
      }
      const boundedRequestQuery = requestQuery.maxTimeMS(ERASURE_PREVIEW_QUERY_MAX_TIME_MS);
      if (!boundedRequestQuery || typeof boundedRequestQuery.session !== "function") {
        throw new TypeError("ERASURE_PREVIEW_QUERY_ADAPTER_INVALID");
      }
      const request = await boundedRequestQuery.session(session);
      if (!request) throw new Error("ERASURE_PREVIEW_REQUEST_NOT_FOUND");
      if (request.requestType !== "account_deletion" || request.status !== "approved" ||
          !request.approvedBy || !request.reviewedBy ||
          String(request.accountId) === String(request.reviewedBy) ||
          String(request.accountId) === String(request.approvedBy) ||
          String(request.reviewedBy) === String(request.approvedBy)) {
        throw new Error("ERASURE_PREVIEW_APPROVED_INDEPENDENT_REQUEST_REQUIRED");
      }
      const subjectAccountId = String(request.accountId);
      if (actorId === subjectAccountId) throw new Error("ERASURE_PREVIEW_REVIEWER_MUST_BE_INDEPENDENT");
      const authorized = await deps.authorizeErasurePreview({
        session, tenantId, actorId, subjectAccountId, requestId: args.requestId,
      });
      if (authorized !== true) throw new Error("ERASURE_PREVIEW_ACTOR_NOT_AUTHORIZED");

      const inventory = snapshotRecord(
        await collectInventoryWithDeadline(deps.collectErasureInventory,
          { session, tenantId, subjectAccountId, requestId: args.requestId },
          deps.inventoryTimeoutMs ?? ERASURE_PREVIEW_INVENTORY_TIMEOUT_MS,
          args.signal),
        ["categories", "complete", "blockers", "inventoryVersion"],
        "ERASURE_PREVIEW_INVENTORY_INVALID");
      if (typeof inventory.complete !== "boolean") throw new TypeError("ERASURE_PREVIEW_INVENTORY_INVALID");
      const categories = snapshotArray(inventory.categories, MAX_CATEGORIES, "ERASURE_PREVIEW_CATEGORIES_INVALID")
        .map(normalizeCategory);
      const blockers = snapshotArray(inventory.blockers, MAX_BLOCKERS, "ERASURE_PREVIEW_BLOCKERS_INVALID")
        .map((item) => requireText(item, 240, "ERASURE_PREVIEW_BLOCKER_INVALID"));
      const inventoryVersion = requireText(inventory.inventoryVersion, 80, "ERASURE_PREVIEW_INVENTORY_VERSION_INVALID");
      const holdQuery = deps.ErasureLegalHold.find({
        tenantId,
        targetType: "account",
        targetId: subjectAccountId,
        active: true,
        $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
      });
      if (!holdQuery || typeof holdQuery.limit !== "function") {
        throw new TypeError("ERASURE_PREVIEW_QUERY_ADAPTER_INVALID");
      }
      const limitedHoldQuery = holdQuery.limit(MAX_HOLDS + 1);
      if (!limitedHoldQuery || typeof limitedHoldQuery.maxTimeMS !== "function") {
        throw new TypeError("ERASURE_PREVIEW_QUERY_ADAPTER_INVALID");
      }
      const boundedHoldQuery = limitedHoldQuery.maxTimeMS(ERASURE_PREVIEW_QUERY_MAX_TIME_MS);
      if (!boundedHoldQuery || typeof boundedHoldQuery.session !== "function") {
        throw new TypeError("ERASURE_PREVIEW_QUERY_ADAPTER_INVALID");
      }
      const holds = await boundedHoldQuery.session(session);
      const holdRows = snapshotArray(holds, MAX_HOLDS, "ERASURE_PREVIEW_HOLDS_INVALID");
      const holdIds = holdRows.map((hold) => {
        const id = String(hold && hold._id);
        if (!OBJECT_ID.test(id)) throw new TypeError("ERASURE_PREVIEW_HOLD_INVALID");
        return id;
      });
      const allBlockers = [...blockers];
      if (!inventory.complete) allBlockers.push("Inventory is incomplete; no execution is permitted.");
      if (holdIds.length) allBlockers.push("One or more active legal holds require independent review.");
      if (allBlockers.length > MAX_BLOCKERS) throw new RangeError("ERASURE_PREVIEW_BLOCKERS_LIMIT_EXCEEDED");
      const status = holdIds.length ? "blocked_by_hold" : allBlockers.length ? "policy_blocked" : "preview_only";
      const [plan] = await deps.ErasurePlan.create([{
        tenantId,
        requestId: request._id,
        accountId: request.accountId,
        status,
        categories,
        holdIds,
        blockers: allBlockers,
        policyVersion: "unapproved",
        policyInventoryVersion: inventoryVersion,
        inventoryComplete: inventory.complete,
        executorAvailable: false,
        retentionAutomationAvailable: false,
        backupPropagationAvailable: false,
        receiptGenerationAvailable: false,
        policyApproved: false,
        previewedBy: actorId,
        previewedAt: now,
        approvals: [],
        executedAt: null,
        executionReceipt: null,
      }], { session });
      return Object.freeze({
        planId: String(plan._id),
        requestId: args.requestId,
        status,
        categoryCount: categories.length,
        activeHoldCount: holdIds.length,
        inventoryComplete: inventory.complete,
        executionEnabled: false,
        exportExecuted: false,
        erasureExecuted: false,
      });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
