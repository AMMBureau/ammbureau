const FIELDS = Object.freeze([
  "status", "accountId", "reviewedBy", "reviewedAt",
  "approvedBy", "approvedAt", "completedAt",
]);

function read(record, key) {
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
    throw new TypeError(`DATA_RIGHTS_LIFECYCLE_FIELD_INVALID:${key}`);
  }
  return descriptor.value;
}

function present(value) {
  return value !== undefined && value !== null;
}

function requireIdentity(value, field) {
  if (typeof value !== "string" || value.length === 0 || value.length > 128 || value.trim() !== value) {
    throw new TypeError(`DATA_RIGHTS_IDENTITY_INVALID:${field}`);
  }
  return value;
}

function validDate(value) {
  return value instanceof Date && Number.isFinite(value.getTime());
}

/**
 * Validate persisted workflow evidence consistency.
 * This is a model-level invariant, not route authorization or a workflow engine.
 */
export function assertDataRightsLifecycle(record) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    throw new TypeError("DATA_RIGHTS_LIFECYCLE_RECORD_REQUIRED");
  }
  const prototype = Object.getPrototypeOf(record);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError("DATA_RIGHTS_LIFECYCLE_RECORD_MUST_BE_PLAIN");
  }
  if (Reflect.ownKeys(record).some((key) => typeof key !== "string" || !FIELDS.includes(key))) {
    throw new TypeError("DATA_RIGHTS_LIFECYCLE_FIELDS_INVALID");
  }

  const values = Object.create(null);
  for (const field of FIELDS) {
    values[field] = Object.hasOwn(record, field) ? read(record, field) : undefined;
  }
  const { status, reviewedBy, reviewedAt, approvedBy, approvedAt, completedAt } = values;
  const accountId = requireIdentity(values.accountId, "accountId");
  if (present(reviewedBy)) requireIdentity(reviewedBy, "reviewedBy");
  if (present(approvedBy)) requireIdentity(approvedBy, "approvedBy");
  if (!["pending", "in_review", "approved", "rejected", "completed", "cancelled"].includes(status)) {
    throw new TypeError("DATA_RIGHTS_LIFECYCLE_STATUS_INVALID");
  }

  const hasReviewer = present(reviewedBy);
  const hasReviewedAt = present(reviewedAt);
  const hasApprover = present(approvedBy);
  const hasApprovedAt = present(approvedAt);
  const hasCompletedAt = present(completedAt);

  if (hasReviewer !== hasReviewedAt || (hasReviewedAt && !validDate(reviewedAt))) {
    throw new Error("DATA_RIGHTS_REVIEWER_TIMESTAMP_PAIR_REQUIRED");
  }
  if (hasApprover !== hasApprovedAt || (hasApprovedAt && !validDate(approvedAt))) {
    throw new Error("DATA_RIGHTS_APPROVER_TIMESTAMP_PAIR_REQUIRED");
  }
  if (hasCompletedAt && !validDate(completedAt)) {
    throw new Error("DATA_RIGHTS_COMPLETION_TIMESTAMP_INVALID");
  }
  if (hasReviewer && hasApprover && approvedAt < reviewedAt) {
    throw new Error("DATA_RIGHTS_APPROVAL_PRECEDES_REVIEW");
  }
  if (hasApprover && hasCompletedAt && completedAt < approvedAt) {
    throw new Error("DATA_RIGHTS_COMPLETION_PRECEDES_APPROVAL");
  }
  if (hasReviewer && reviewedBy === accountId) {
    throw new Error("DATA_RIGHTS_SELF_REVIEW_FORBIDDEN");
  }
  if (hasApprover && approvedBy === accountId) {
    throw new Error("DATA_RIGHTS_SELF_APPROVAL_FORBIDDEN");
  }
  if (hasApprover && !hasReviewer) {
    throw new Error("DATA_RIGHTS_APPROVAL_REQUIRES_INDEPENDENT_REVIEW");
  }
  if (hasApprover && reviewedBy === approvedBy) {
    throw new Error("DATA_RIGHTS_REVIEWER_APPROVER_MUST_DIFFER");
  }
  if (["in_review", "approved", "rejected", "completed"].includes(status) && !hasReviewer) {
    throw new Error("DATA_RIGHTS_STATUS_REQUIRES_REVIEW_EVIDENCE");
  }
  if (["approved", "completed"].includes(status) && !hasApprover) {
    throw new Error("DATA_RIGHTS_STATUS_REQUIRES_APPROVAL_EVIDENCE");
  }
  if (status === "completed" && !hasCompletedAt) {
    throw new Error("DATA_RIGHTS_COMPLETION_TIMESTAMP_REQUIRED");
  }
  if (status !== "completed" && hasCompletedAt) {
    throw new Error("DATA_RIGHTS_COMPLETION_TIMESTAMP_STATUS_MISMATCH");
  }
  if (status === "rejected" && hasApprover) {
    throw new Error("DATA_RIGHTS_REJECTED_REQUEST_CANNOT_HAVE_APPROVAL");
  }
  return true;
}
