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

function ownDataValue(record, key) {
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  if (!descriptor || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable) {
    throw new TypeError(`DATA_RIGHTS_REVIEW_CONTEXT_INVALID:${key}`);
  }
  return descriptor.value;
}

function requireOpaqueId(value, field) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 128 || value.trim() !== value) {
    throw new TypeError(`DATA_RIGHTS_REVIEW_ID_INVALID:${field}`);
  }
  return value;
}

export function assertIndependentDataRightsReviewer(context) {
  if (!context || typeof context !== 'object' || Array.isArray(context)) {
    throw new TypeError('DATA_RIGHTS_REVIEW_CONTEXT_REQUIRED');
  }
  const prototype = Object.getPrototypeOf(context);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError('DATA_RIGHTS_REVIEW_CONTEXT_MUST_BE_PLAIN');
  }
  const keys = Reflect.ownKeys(context);
  if (keys.some((key) => typeof key !== 'string' || !REQUIRED_FIELDS.includes(key))
    || REQUIRED_FIELDS.some((key) => !Object.hasOwn(context, key))) {
    throw new TypeError('DATA_RIGHTS_REVIEW_CONTEXT_FIELDS_INVALID');
  }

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
