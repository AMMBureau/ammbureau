import { commitTenantMutation } from "./tenantMutationTransaction.mjs";

const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const COMMANDS = new Set(["start-review", "reject", "approve", "cancel"]);
const DATA_RIGHTS_QUERY_MAX_TIME_MS = 10_000;

function throwIfAborted(signal) {
  if (signal?.aborted) throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
}

function snapshotRecord(value, allowed, code, required = []) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(code);
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error(code);
    const keys = Reflect.ownKeys(value);
    if (keys.some((key) => typeof key !== "string" || !allowed.has(key)) ||
        required.some((key) => !keys.includes(key))) throw new Error(code);
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error(code);
      Object.defineProperty(output, key, { value: descriptor.value, enumerable: true });
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}
function canonicalDate(value) {
  if (typeof value !== "string") throw new TypeError("DATA_RIGHTS_NOW_INVALID");
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds) || new Date(milliseconds).toISOString() !== value) {
    throw new TypeError("DATA_RIGHTS_NOW_INVALID");
  }
  return new Date(milliseconds);
}
function requireReason(value) {
  if (typeof value !== "string" || value.trim() !== value || value.length < 3 || value.length > 1000) {
    throw new TypeError("DATA_RIGHTS_REASON_REQUIRED");
  }
  return value;
}

const NOTICE = Object.freeze({
  "start-review": ["Data-rights request update", "Your request has entered review."],
  reject: ["Data-rights request update", "Your request was reviewed and could not be approved."],
  approve: ["Data-rights request update", "Your request was approved. This does not mean an export or deletion has been executed."],
  cancel: ["Data-rights request update", "Your data-rights request was cancelled."],
});

/**
 * Versioned data-rights review and approval service.
 * Approval is not execution: ErasurePlan remains preview-only and no export,
 * erasure, anonymization or completion action is performed here.
 */
export async function transitionDataRightsRequest(input, dependencies) {
  const args = snapshotRecord(input, new Set([
    "tenantScope", "actorId", "requestId", "expectedVersion", "command", "reason", "now", "signal",
  ]), "DATA_RIGHTS_SERVICE_INPUT_INVALID", ["tenantScope", "actorId", "requestId", "expectedVersion", "command", "now"]);
  const deps = snapshotRecord(dependencies, new Set([
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox", "DataRightsRequest", "authorizeDataRightsActor",
  ]), "DATA_RIGHTS_SERVICE_DEPENDENCIES_INVALID", [
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox", "DataRightsRequest", "authorizeDataRightsActor",
  ]);
  if (typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      typeof args.requestId !== "string" || !OBJECT_ID.test(args.requestId) ||
      !Number.isSafeInteger(args.expectedVersion) || args.expectedVersion < 0 ||
      !COMMANDS.has(args.command) || typeof deps.DataRightsRequest?.findOne !== "function" ||
      typeof deps.authorizeDataRightsActor !== "function") {
    throw new TypeError("DATA_RIGHTS_SERVICE_ARGUMENTS_INVALID");
  }
  const now = canonicalDate(args.now);
  const reason = args.reason === undefined ? undefined : requireReason(args.reason);
  if (["reject", "cancel"].includes(args.command) && !reason) throw new TypeError("DATA_RIGHTS_REASON_REQUIRED");
  const [title, body] = NOTICE[args.command];
  const action = "data_rights.request." + args.command;
  return commitTenantMutation({
    tenantScope: args.tenantScope,
    actorId: args.actorId,
    action,
    targetType: "DataRightsRequest",
    targetId: args.requestId,
    metadata: { command: args.command, expectedVersion: args.expectedVersion },
    notifications: [],
    signal: args.signal,
    mutate: async ({ session, tenantId, actorId }) => {
      const requestQuery = deps.DataRightsRequest.findOne({
        _id: args.requestId, tenantId,
      });
      if (!requestQuery || typeof requestQuery.maxTimeMS !== "function") {
        throw new TypeError("DATA_RIGHTS_QUERY_ADAPTER_INVALID");
      }
      const boundedRequestQuery = requestQuery.maxTimeMS(DATA_RIGHTS_QUERY_MAX_TIME_MS);
      if (!boundedRequestQuery || typeof boundedRequestQuery.session !== "function") {
        throw new TypeError("DATA_RIGHTS_QUERY_ADAPTER_INVALID");
      }
      const request = await boundedRequestQuery.session(session);
      throwIfAborted(args.signal);
      if (!request) throw new Error("DATA_RIGHTS_REQUEST_NOT_FOUND");
      const subjectAccountId = String(request.accountId);
      if (!["start-review", "reject", "approve", "cancel"].includes(args.command)) {
        throw new Error("DATA_RIGHTS_COMMAND_FORBIDDEN");
      }
      if (args.command === "cancel" && actorId !== subjectAccountId) {
        throw new Error("DATA_RIGHTS_SUBJECT_CANCELLATION_ONLY");
      }
      if (args.command !== "cancel" && actorId === subjectAccountId) {
        throw new Error("DATA_RIGHTS_REVIEWER_MUST_BE_INDEPENDENT");
      }
      if (!Number.isSafeInteger(request.version) || request.version < 0) {
        throw new Error("DATA_RIGHTS_VERSION_INVALID");
      }
      if (request.version !== args.expectedVersion) throw new Error("DATA_RIGHTS_VERSION_CONFLICT");
      const authorized = await deps.authorizeDataRightsActor({
        session, tenantId, actorId, subjectAccountId, requestType: request.requestType,
        command: args.command, reviewerId: request.reviewedBy ? String(request.reviewedBy) : undefined,
        signal: args.signal,
      });
      throwIfAborted(args.signal);
      if (authorized !== true) throw new Error("DATA_RIGHTS_ACTOR_NOT_AUTHORIZED");

      if (args.command === "start-review") {
        if (request.status !== "pending") throw new Error("DATA_RIGHTS_TRANSITION_FORBIDDEN");
        request.status = "in_review";
        request.reviewedBy = actorId;
        request.reviewedAt = now;
      } else if (args.command === "reject") {
        if (!["pending", "in_review"].includes(request.status)) throw new Error("DATA_RIGHTS_TRANSITION_FORBIDDEN");
        if (request.status === "pending") {
          request.reviewedBy = actorId;
          request.reviewedAt = now;
        }
        request.status = "rejected";
        request.resolutionNote = reason;
      } else if (args.command === "approve") {
        if (request.status !== "in_review" || !request.reviewedBy ||
            String(request.reviewedBy) === actorId) throw new Error("DATA_RIGHTS_INDEPENDENT_APPROVAL_REQUIRED");
        request.status = "approved";
        request.approvedBy = actorId;
        request.approvedAt = now;
      } else {
        if (!["pending", "in_review", "approved"].includes(request.status)) throw new Error("DATA_RIGHTS_TRANSITION_FORBIDDEN");
        request.status = "cancelled";
        request.resolutionNote = reason;
      }
      throwIfAborted(args.signal);
      await request.save({ session });
      throwIfAborted(args.signal);
      await deps.NotificationOutbox.create([{
        tenantId,
        recipientAccountId: subjectAccountId,
        category: "system",
        title,
        body,
        actionUrl: "/settings/privacy",
        idempotencyKey: "data-rights:" + args.requestId + ":" + request.version + ":" + args.command,
      }], { session });
      throwIfAborted(args.signal);
      return Object.freeze({
        requestId: String(request._id),
        status: request.status,
        version: request.version,
      });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
