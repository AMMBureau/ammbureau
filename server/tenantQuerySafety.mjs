const PROHIBITED_AGGREGATION_STAGES = new Set([
  '$lookup', '$unionWith', '$graphLookup', '$out', '$merge',
  '$search', '$searchMeta', '$geoNear', '$vectorSearch', '$changeStream',
  '$collStats', '$indexStats', '$documents',
  '$currentOp', '$planCacheStats', '$listLocalSessions', '$listSessions',
]);

function isValidDateScalar(value) {
  if (!(value instanceof Date)) return false;
  try {
    return Number.isFinite(Date.prototype.getTime.call(value));
  } catch {
    return false;
  }
}

function isValidRegExpScalar(value) {
  if (!(value instanceof RegExp)) return false;
  try {
    const sourceGetter = Object.getOwnPropertyDescriptor(RegExp.prototype, 'source')?.get;
    return typeof sourceGetter === 'function' && typeof sourceGetter.call(value) === 'string';
  } catch {
    return false;
  }
}

function isPlainRecord(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/** Read own data properties without invoking getters; null means malformed. */
function ownDataEntries(value) {
  if (!isPlainRecord(value)) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.some((key) => typeof key !== 'string')) return null;
  const entries = [];
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable) return null;
    entries.push([key, descriptor.value]);
  }
  return entries;
}

function inspectTenantAggregation(pipeline) {
  const active = new Set();
  const inspect = (value) => {
    if (typeof value === 'function') return true;
    if (!value || typeof value !== 'object') return false;
    if (active.has(value)) return true;
    active.add(value);
    let unsafe = false;
    if (Array.isArray(value)) {
      if (Object.getPrototypeOf(value) !== Array.prototype) unsafe = true;
      else {
        const keys = Reflect.ownKeys(value);
        if (keys.some((key) => key !== 'length' &&
          (typeof key !== 'string' || !/^(0|[1-9]\d*)$/.test(key)))) return true;
        for (let index = 0; !unsafe && index < value.length; index += 1) {
          const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
          if (!descriptor || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable || inspect(descriptor.value)) unsafe = true;
        }
      }
    } else if (isPlainRecord(value)) {
      const entries = ownDataEntries(value);
      if (!entries) unsafe = true;
      else {
        for (const [key, nested] of entries) {
          if (PROHIBITED_AGGREGATION_STAGES.has(key) || inspect(nested)) {
            unsafe = true;
            break;
          }
        }
      }
    } else if (value instanceof RegExp) {
      if (!isValidRegExpScalar(value)) unsafe = true;
    } else if (value instanceof Date) {
      if (!isValidDateScalar(value)) unsafe = true;
    } else {
      const prototype = Object.getPrototypeOf(value);
      const ctor = prototype && Object.getOwnPropertyDescriptor(prototype, 'constructor');
      const ctorName = ctor && Object.hasOwn(ctor, 'value') ? ctor.value?.name : undefined;
      if (typeof ctorName !== 'string' ||
          !/^(ObjectId|Decimal128|Long|Binary|Timestamp|UUID|Int32|Double|MinKey|MaxKey|BSONRegExp)$/.test(ctorName)) unsafe = true;
    }
    // BSON ObjectId and Date values are scalar expression values, not pipelines.
    active.delete(value);
    return unsafe;
  };
  if (!Array.isArray(pipeline) || Object.getPrototypeOf(pipeline) !== Array.prototype) return true;
  for (let index = 0; index < pipeline.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(pipeline, String(index));
    if (!descriptor || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable || !isPlainRecord(descriptor.value)) return true;
  }
  return inspect(pipeline);
}

const PROTECTED_TENANT_FIELDS = new Set(['tenantId', 'demoBatchId', 'isDemoData']);

function isSafeTenantUpdateScalar(value) {
  if (value instanceof Date) return isValidDateScalar(value);
  if (value instanceof RegExp) return isValidRegExpScalar(value);
  const prototype = Object.getPrototypeOf(value);
  const ctor = prototype && Object.getOwnPropertyDescriptor(prototype, 'constructor');
  const ctorName = ctor && Object.hasOwn(ctor, 'value') ? ctor.value?.name : undefined;
  return typeof ctorName === 'string' &&
    /^(ObjectId|Decimal128|Long|Binary|Timestamp|UUID|Int32|Double|MinKey|MaxKey|BSONRegExp)$/.test(ctorName);
}

function ownArrayDataEntries(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.some((key) => key !== 'length' &&
          (typeof key !== 'string' || !/^(0|[1-9]\d*)$/.test(key)))) return null;
  const entries = [];
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable) return null;
    entries.push([String(index), descriptor.value]);
  }
  return entries;
}


function hasNestedProtectedField(value, allowRootProtectedFields = false, seen = new Set()) {
  if (!value || typeof value !== 'object') return false;
  if (seen.has(value)) return true;
  seen.add(value);
  let entries;
  if (Array.isArray(value)) {
    entries = ownArrayDataEntries(value);
    if (!entries) return true;
  } else if (isPlainRecord(value)) {
    entries = ownDataEntries(value);
    if (!entries) return true;
  } else {
    const safeScalar = isSafeTenantUpdateScalar(value);
    seen.delete(value);
    return !safeScalar;
  }
  for (const [field, nested] of entries) {
    const pathParts = String(field).split('.');
    const isAllowedRootField = allowRootProtectedFields && pathParts.length === 1 && PROTECTED_TENANT_FIELDS.has(field);
    if (pathParts.some((part) => PROTECTED_TENANT_FIELDS.has(part)) && !isAllowedRootField) return true;
    if (nested && typeof nested === 'object' && hasNestedProtectedField(nested, false, seen)) return true;
  }
  seen.delete(value);
  return false;
}

/** Root $setOnInsert protected fields are accepted only for middleware stamping. */
function inspectTenantUpdate(update) {
  // Mongoose update payloads must be plain records. Nullish values and
  // primitives are malformed input, not safe no-op updates.
  if (!isPlainRecord(update)) return true;
  const entries = ownDataEntries(update);
  if (!entries) return true;
  const operatorEntries = entries.filter(([key]) => key.startsWith('$'));
  if (operatorEntries.length === 0) return false;
  if (operatorEntries.length !== entries.length) return true;
  for (const [operator, values] of operatorEntries) {
    if (operator === '$rename') return true;
    if (!isPlainRecord(values)) return true;
    if (operator === '$setOnInsert') {
      if (hasNestedProtectedField(values, true)) return true;
      continue;
    }
    if (hasNestedProtectedField(values, false)) return true;
  }
  return false;
}


const PROHIBITED_QUERY_OPERATORS = new Set(['$where', '$function', '$accumulator']);

/**
 * Reject malformed/accessor-backed query filters before Mongoose inspects them.
 * BSON values, Date and RegExp are treated as scalar query values; plain records
 * and arrays are recursively validated using own data descriptors only.
 */
function inspectTenantFilter(filter) {
  const active = new Set();
  const inspect = (value) => {
    if (typeof value === 'function') return true;
    if (!value || typeof value !== 'object') return false;
    if (value instanceof Date) return !isValidDateScalar(value);
    if (value instanceof RegExp) return !isValidRegExpScalar(value);
    if (active.has(value)) return true;
    active.add(value);
    let unsafe = false;
    if (Array.isArray(value)) {
      if (Object.getPrototypeOf(value) !== Array.prototype) unsafe = true;
      else {
        const keys = Reflect.ownKeys(value);
        if (keys.some((key) => key !== 'length' &&
          (typeof key !== 'string' || !/^(0|[1-9]\d*)$/.test(key)))) unsafe = true;
        for (let index = 0; !unsafe && index < value.length; index += 1) {
          const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
          if (!descriptor || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable || inspect(descriptor.value)) unsafe = true;
        }
      }
    } else if (isPlainRecord(value)) {
      const entries = ownDataEntries(value);
      if (!entries) unsafe = true;
      else {
        for (const [key, nested] of entries) {
          if (PROHIBITED_QUERY_OPERATORS.has(key) || inspect(nested)) {
            unsafe = true;
            break;
          }
        }
      }
    } else {
      // Opaque BSON scalar objects (ObjectId, Decimal128, etc.) are permitted.
      // Custom class instances are rejected to avoid caller-defined coercion.
      const prototype = Object.getPrototypeOf(value);
      const ctor = prototype && Object.getOwnPropertyDescriptor(prototype, 'constructor');
      const ctorName = ctor && Object.hasOwn(ctor, 'value') ? ctor.value?.name : undefined;
      if (typeof ctorName !== 'string' || !/^(ObjectId|Decimal128|Long|Binary|Timestamp|UUID|Int32|Double|MinKey|MaxKey|BSONRegExp)$/.test(ctorName)) unsafe = true;
    }
    active.delete(value);
    return unsafe;
  };
  return !isPlainRecord(filter) || inspect(filter);
}


// A reflection trap or revoked Proxy is malformed untrusted query input.
// Normalize every inspection failure to a deny result so middleware can reject
// it through the ordinary tenant-safety path instead of leaking an exception.
export function hasUnsafeTenantAggregation(pipeline) {
  try { return inspectTenantAggregation(pipeline); } catch { return true; }
}

export function hasUnsafeTenantUpdate(update) {
  try { return inspectTenantUpdate(update); } catch { return true; }
}

export function hasUnsafeTenantFilter(filter) {
  try { return inspectTenantFilter(filter); } catch { return true; }
}
