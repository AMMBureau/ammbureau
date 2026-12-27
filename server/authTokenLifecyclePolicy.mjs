function snapshotRecord(value, code) {
  try {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(code);
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new TypeError(code);
    const result = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== 'string') throw new TypeError(code);
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable) throw new TypeError(code);
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}

function validDate(value) {
  try { return value instanceof Date && Number.isFinite(Date.prototype.getTime.call(value)); }
  catch { return false; }
}

/**
 * Auth tokens are issued once and consumed once. The only permitted query
 * mutation is an atomic consumedAt transition guarded by _id + consumedAt:null.
 * Tenant middleware adds tenantId to the selector before this hook executes.
 */
export function assertAuthTokenConsumeQuery(filter, update) {
  const selector = snapshotRecord(filter, 'AUTH_TOKEN_FILTER_INVALID');
  const selectorKeys = Object.keys(selector);
  if (!selectorKeys.includes('_id') || selector._id === null || selector._id === undefined ||
      selector.consumedAt !== null ||
      selectorKeys.some(key => !['_id', 'consumedAt', 'tenantId'].includes(key)) ||
      selector.tenantId === null || selector.tenantId === undefined) {
    throw new Error('AUTH_TOKEN_CONSUME_SELECTOR_INVALID');
  }

  const updateSnapshot = snapshotRecord(update, 'AUTH_TOKEN_UPDATE_INVALID');
  if (Object.keys(updateSnapshot).length !== 1 || !Object.hasOwn(updateSnapshot, '$set')) {
    throw new Error('AUTH_TOKEN_UPDATE_FORBIDDEN');
  }
  const set = snapshotRecord(updateSnapshot.$set, 'AUTH_TOKEN_UPDATE_INVALID');
  const setKeys = Object.keys(set);
  if (!setKeys.includes('consumedAt') ||
      setKeys.some(key => !['consumedAt', 'updatedAt'].includes(key)) ||
      !validDate(set.consumedAt) ||
      (Object.hasOwn(set, 'updatedAt') && !validDate(set.updatedAt))) {
    throw new Error('AUTH_TOKEN_UPDATE_FORBIDDEN');
  }
  return true;
}

export function assertAuthTokenDocumentSaveAllowed(isNew) {
  if (isNew !== true) throw new Error('AUTH_TOKEN_EXISTING_DOCUMENT_SAVE_FORBIDDEN_USE_ATOMIC_CONSUME');
  return true;
}

export function assertAuthTokenQueryOperationAllowed(operation) {
  if (operation !== 'updateOne' && operation !== 'findOneAndUpdate') {
    throw new Error('AUTH_TOKEN_QUERY_OPERATION_FORBIDDEN');
  }
  return true;
}
