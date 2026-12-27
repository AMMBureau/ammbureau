const ALLOWED_KEYS = new Set(["tenantId", "tenantSlug", "demoBatchId"]);

function isPlainRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Snapshot a trusted tenant context before placing it in AsyncLocalStorage.
 * Only explicit own data properties are accepted; the returned value is
 * immutable and cannot be changed by mutating the caller's original object.
 *
 * Reflection on a Proxy can execute caller-controlled traps. Normalize every
 * such failure to the same fail-closed denial used for malformed scopes.
 */
export function normalizeTenantScope(scope) {
  try {
    if (!isPlainRecord(scope)) throw new TypeError("INVALID_TENANT_SCOPE");
    for (const key of Reflect.ownKeys(scope)) {
      if (typeof key !== "string" || !ALLOWED_KEYS.has(key)) {
        throw new TypeError("INVALID_TENANT_SCOPE");
      }
      const descriptor = Object.getOwnPropertyDescriptor(scope, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new TypeError("INVALID_TENANT_SCOPE");
      }
    }

    const tenantId = Object.getOwnPropertyDescriptor(scope, "tenantId")?.value;
    const tenantSlug = Object.getOwnPropertyDescriptor(scope, "tenantSlug")?.value;
    const demoBatchId = Object.getOwnPropertyDescriptor(scope, "demoBatchId")?.value;
    if (typeof tenantId !== "string" || tenantId.length > 128 ||
        tenantId !== tenantId.trim() || !/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(tenantId) ||
        typeof tenantSlug !== "string" || !/^[a-z0-9-]{2,48}$/.test(tenantSlug)) {
      throw new TypeError("INVALID_TENANT_SCOPE");
    }
    if (demoBatchId !== undefined && (typeof demoBatchId !== "string" || demoBatchId.length > 128 ||
        demoBatchId !== demoBatchId.trim() || !/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(demoBatchId))) {
      throw new TypeError("INVALID_TENANT_SCOPE");
    }

    return Object.freeze(demoBatchId === undefined
      ? { tenantId, tenantSlug }
      : { tenantId, tenantSlug, demoBatchId });
  } catch (error) {
    if (error instanceof TypeError && error.message === "INVALID_TENANT_SCOPE") throw error;
    throw new TypeError("INVALID_TENANT_SCOPE");
  }
}
