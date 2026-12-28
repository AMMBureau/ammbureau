/**
 * Backend data-rights reviewer identity guard.
 *
 * This is a pure policy primitive, not a route, authorization middleware or
 * durable workflow. Callers must derive actor identity from authenticated
 * server context and subject/tenant identity from the persisted request.
 */
const REQUIRED_FIELDS = Object.freeze([
  'actorAccountId',
  'subjectAccountId',
  'actorTenantId',
  'requestTenantId',
]);

function isKnownReviewerContextError(error) {
  try {
    return error instanceof TypeError &&
      typeof error.message === "string" &&
      error.message.startsWith("DATA_RIGHTS_REVIEW_CONTEXT");
  } catch {
    // A Proxy trap may throw an arbitrary object, including a revoked Proxy.
    // Error classification must not re-trigger hostile reflection.
    return false;
  }
}

function snapshotReviewerContext(context) {
  try {
    if (!context || typeof context !== "object" || Array.isArray(context)) {
      throw new TypeError("DATA_RIGHTS_REVIEW_CONTEXT_REQUIRED");
    }
    const prototype = Object.getPrototypeOf(context);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new TypeError("DATA_RIGHTS_REVIEW_CONTEXT_MUST_BE_PLAIN");
    }
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(context)) {
      if (typeof key !== "string" || !REQUIRED_FIELDS.includes(key)) {
        throw new TypeError("DATA_RIGHTS_REVIEW_CONTEXT_FIELDS_INVALID");
      }
      const descriptor = Object.getOwnPropertyDescriptor(context, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new TypeError(`DATA_RIGHTS_REVIEW_CONTEXT_INVALID:${String(key)}`);
      }
      Object.defineProperty(snapshot, key, {
        value: descriptor.value, enumerable: true, writable: false, configurable: false,
      });
    }
    if (REQUIRED_FIELDS.some((key) => !Object.hasOwn(snapshot, key))) {
      throw new TypeError("DATA_RIGHTS_REVIEW_CONTEXT_FIELDS_INVALID");
    }
    return snapshot;
  } catch (error) {
    if (isKnownReviewerContextError(error)) throw error;
    throw new TypeError("DATA_RIGHTS_REVIEW_CONTEXT_INVALID");
  }
}

function ownDataValue(record, key) {
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
    throw new TypeError(`DATA_RIGHTS_REVIEW_CONTEXT_INVALID:${key}`);
  }
  return descriptor.value;
}

function requireOpaqueId(value, field) {
  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value.length > 128 ||
    value.trim() !== value ||
    /[\p{Cc}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\p{Zl}\p{Zp}]/u.test(value)
  ) {
    throw new TypeError('DATA_RIGHTS_REVIEW_ID_INVALID:' + field);
  }
  return value;
}

export function assertIndependentDataRightsReviewer(context) {
  context = snapshotReviewerContext(context);

  const actorAccountId = requireOpaqueId(ownDataValue(context, 'actorAccountId'), 'actorAccountId');
  const subjectAccountId = requireOpaqueId(ownDataValue(context, 'subjectAccountId'), 'subjectAccountId');
  const actorTenantId = requireOpaqueId(ownDataValue(context, 'actorTenantId'), 'actorTenantId');
  const requestTenantId = requireOpaqueId(ownDataValue(context, 'requestTenantId'), 'requestTenantId');

  if (actorTenantId !== requestTenantId) {
    throw new Error('DATA_RIGHTS_REVIEW_TENANT_MISMATCH');
  }
  if (actorAccountId === subjectAccountId) {
    throw new Error('DATA_RIGHTS_REVIEW_SELF_REVIEW_FORBIDDEN');
  }

  return Object.freeze({ reviewerAccountId: actorAccountId, tenantId: actorTenantId });
}
