const FIELDS = Object.freeze([
  "status", "accountId", "reviewedBy", "reviewedAt",
  "approvedBy", "approvedAt", "completedAt",
]);

function snapshotLifecycleRecord(record) {
  if (!record || typeof record !== "object") {
    throw new TypeError("DATA_RIGHTS_LIFECYCLE_RECORD_REQUIRED");
  }
  let isArray;
  try {
    isArray = Array.isArray(record);
  } catch {
    throw new TypeError("DATA_RIGHTS_LIFECYCLE_RECORD_INVALID");
  }
  if (isArray) throw new TypeError("DATA_RIGHTS_LIFECYCLE_RECORD_REQUIRED");
  let prototype;
  let keys;
  try {
    prototype = Object.getPrototypeOf(record);
    keys = Reflect.ownKeys(record);
  } catch {
    throw new TypeError("DATA_RIGHTS_LIFECYCLE_RECORD_INVALID");
  }
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError("DATA_RIGHTS_LIFECYCLE_RECORD_MUST_BE_PLAIN");
  }
  if (keys.some((key) => typeof key !== "string" || !FIELDS.includes(key))) {
    throw new TypeError("DATA_RIGHTS_LIFECYCLE_FIELDS_INVALID");
  }
  const snapshot = Object.create(null);
  for (const key of keys) {
    let descriptor;
    try {
      descriptor = Object.getOwnPropertyDescriptor(record, key);
    } catch {
      throw new TypeError("DATA_RIGHTS_LIFECYCLE_RECORD_INVALID");
    }
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
      throw new TypeError(`DATA_RIGHTS_LIFECYCLE_FIELD_INVALID:${String(key)}`);
    }
    Object.defineProperty(snapshot, key, {
      value: descriptor.value,
      enumerable: true,
      writable: false,
      configurable: false,
    });
  }
  return snapshot;
}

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
  if (typeof value !== "string" || value.length === 0 || value.length > 128 || value.trim() !== value || /[\p{Cc}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\p{Zl}\p{Zp}]/u.test(value)) {
    throw new TypeError(`DATA_RIGHTS_IDENTITY_INVALID:${field}`);
  }
  return value;
}

function dateTime(value) {
  // The intrinsic brand check rejects non-Date values, cross-realm safely,
  // and without invoking Proxy prototype traps or instance overrides.
  try {
    const milliseconds = Date.prototype.getTime.call(value);
    return Number.isFinite(milliseconds) ? milliseconds : Number.NaN;
  } catch {
    return Number.NaN;
  }
}

function validDate(value) {
  return Number.isFinite(dateTime(value));
}

/**
 * Validate persisted workflow evidence consistency.
 * This is a model-level invariant, not route authorization or a workflow engine.
 */
export function assertDataRightsLifecycle(record) {
  record = snapshotLifecycleRecord(record);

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
  const reviewedTime = hasReviewedAt ? dateTime(reviewedAt) : Number.NaN;
  const approvedTime = hasApprovedAt ? dateTime(approvedAt) : Number.NaN;
  const completedTime = hasCompletedAt ? dateTime(completedAt) : Number.NaN;

  if (hasReviewer !== hasReviewedAt || (hasReviewedAt && !Number.isFinite(reviewedTime))) {
    throw new Error("DATA_RIGHTS_REVIEWER_TIMESTAMP_PAIR_REQUIRED");
  }
  if (hasApprover !== hasApprovedAt || (hasApprovedAt && !Number.isFinite(approvedTime))) {
    throw new Error("DATA_RIGHTS_APPROVER_TIMESTAMP_PAIR_REQUIRED");
  }
  if (hasCompletedAt && !Number.isFinite(completedTime)) {
    throw new Error("DATA_RIGHTS_COMPLETION_TIMESTAMP_INVALID");
  }
  if (hasReviewer && hasApprover && approvedTime < reviewedTime) {
    throw new Error("DATA_RIGHTS_APPROVAL_PRECEDES_REVIEW");
  }
  if (hasApprover && hasCompletedAt && completedTime < approvedTime) {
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
