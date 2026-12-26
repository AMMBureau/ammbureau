import { assertPlainDataRecord } from "./plainDataContract.mjs";

const TERMINAL = new Set(["completed", "denied", "cancelled"]);
const STAFF_ROLES = new Set(["privacy-officer"]);

function snapshotRecord(value, field) {
  assertPlainDataRecord(value, field);
  try {
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (typeof key !== "string" || !descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new TypeError("INVALID_" + field.toUpperCase());
      }
      Object.defineProperty(snapshot, key, { value: descriptor.value, enumerable: true, writable: false, configurable: false });
    }
    return snapshot;
  } catch {
    throw new TypeError("INVALID_" + field.toUpperCase());
  }
}

function requireText(value, field) {
  if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`);
}

/**
 * Apply a data-rights request state transition.
 * This helper deliberately stores evidence identifiers, never personal data.
 * Tenant authorization, identity proofing and legal decisions remain server duties.
 */
export function transitionDataRightsRequest(request, command, actor, context = {}) {
  request = snapshotRecord(request, "request");
  command = snapshotRecord(command, "command");
  actor = snapshotRecord(actor, "actor");
  context = snapshotRecord(context, "context");
  for (const field of ["id", "tenantId", "subjectId", "type", "status"]) requireText(request[field], field);
  if (!["access", "export", "rectification", "erasure"].includes(request.type)) throw new Error("UNSUPPORTED_REQUEST_TYPE");
  requireText(actor?.id, "actor_id");
  requireText(actor?.tenantId, "actor_tenant_id");
  if (actor.tenantId !== request.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  // Use wall time only when the optional field is absent. Explicit null/undefined
  // and malformed timestamps are invalid inputs, not an instruction to use now.
  const nowDescriptor = Object.getOwnPropertyDescriptor(context, "now");
  const now = nowDescriptor ? nowDescriptor.value : new Date().toISOString();
  requireText(now, "now");
  const nowMillis = Date.parse(now);
  if (!Number.isFinite(nowMillis) || new Date(nowMillis).toISOString() !== now) {
    throw new TypeError("INVALID_NOW");
  }
  if (TERMINAL.has(request.status)) throw new Error("REQUEST_TERMINAL");
  const attempts = request.attempts === undefined ? 0 : request.attempts;
  if (!Number.isSafeInteger(attempts) || attempts < 0) throw new TypeError("INVALID_ATTEMPTS");
  const next = { ...request, updatedAt: now, attempts };
  const staff = STAFF_ROLES.has(actor.role);
  const independentStaff = staff && actor.id !== request.subjectId;

  switch (command?.type) {
    case "start-review":
      if (request.status !== "requested" || !independentStaff) throw new Error("REVIEW_NOT_ALLOWED");
      next.status = "identity-review";
      next.reviewedBy = actor.id;
      break;
    case "approve":
      if (request.status !== "identity-review" || !independentStaff
        || typeof request.reviewedBy !== "string" || request.reviewedBy === actor.id) {
        throw new Error("APPROVAL_NOT_ALLOWED");
      }
      requireText(command.evidenceId, "evidence_id");
      next.status = "approved";
      next.approvedBy = actor.id;
      next.approvedAt = now;
      next.decisionEvidenceId = command.evidenceId;
      break;
    case "deny":
      if (request.status !== "identity-review" || !independentStaff) throw new Error("DENIAL_NOT_ALLOWED");
      requireText(command.reasonCode, "reason_code");
      next.status = "denied";
      next.reasonCode = command.reasonCode;
      break;
    case "begin-processing":
      if (!independentStaff || request.status !== "approved") throw new Error("PROCESSING_NOT_ALLOWED");
      requireText(request.decisionEvidenceId, "decision_evidence_id");
      const maxAttempts = context.maxAttempts ?? 3;
      if (!Number.isSafeInteger(maxAttempts) || maxAttempts < 1) throw new TypeError("INVALID_MAX_ATTEMPTS");
      if (next.attempts >= maxAttempts) throw new Error("RETRY_LIMIT_REACHED");
      if (request.type === "erasure" && context.legalHoldActive === true) throw new Error("LEGAL_HOLD_ACTIVE");
      next.status = "processing";
      next.attempts += 1;
      next.processingStartedAt = now;
      break;
    case "retry":
      if (!independentStaff || request.status !== "failed") throw new Error("PROCESSING_NOT_ALLOWED");
      requireText(request.decisionEvidenceId, "decision_evidence_id");
      requireText(request.failureReasonCode, "failure_reason_code");
      const retryLimit = context.maxAttempts ?? 3;
      if (!Number.isSafeInteger(retryLimit) || retryLimit < 1) throw new TypeError("INVALID_MAX_ATTEMPTS");
      if (next.attempts >= retryLimit) throw new Error("RETRY_LIMIT_REACHED");
      if (request.type === "erasure" && context.legalHoldActive === true) throw new Error("LEGAL_HOLD_ACTIVE");
      next.status = "processing";
      next.attempts += 1;
      next.processingStartedAt = now;
      break;
    case "complete":
      if (request.status !== "processing" || actor.role !== "system") throw new Error("COMPLETION_NOT_ALLOWED");
      requireText(command.completionEvidenceId, "completion_evidence_id");
      if (request.type === "erasure" && context.backupPropagationVerified !== true) throw new Error("BACKUP_PROPAGATION_UNVERIFIED");
      next.status = "completed";
      next.completionEvidenceId = command.completionEvidenceId;
      next.completedAt = now;
      break;
    case "fail":
      if (request.status !== "processing" || !independentStaff) throw new Error("FAILURE_NOT_ALLOWED");
      requireText(command.reasonCode, "reason_code");
      next.status = "failed";
      next.failureReasonCode = command.reasonCode;
      break;
    case "cancel":
      if (!["requested", "identity-review", "approved", "failed"].includes(request.status)) throw new Error("CANCELLATION_NOT_ALLOWED");
      if (!staff && actor.id !== request.subjectId) throw new Error("CANCELLATION_NOT_ALLOWED");
      next.status = "cancelled";
      break;
    default:
      throw new Error("UNKNOWN_DATA_RIGHTS_COMMAND");
  }
  return next;
}

export function isDataRightsRequestTerminal(status) {
  return TERMINAL.has(status);
}
