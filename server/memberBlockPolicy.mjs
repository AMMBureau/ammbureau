function isPlainRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function readRequiredString(record, key) {
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  if (!descriptor || !Object.hasOwn(descriptor, "value") ||
      typeof descriptor.value !== "string" || descriptor.value.trim() === "") {
    return null;
  }
  return descriptor.value;
}

/**
 * Fail-closed bilateral block gate for normalized server Block records.
 *
 * The current persistence model represents an active block by record
 * existence (Block.blockerId + Block.blockedAccountId); it has no status
 * field or soft-revocation state. Callers must query within the authenticated
 * tenant context and normalize BSON ObjectIds to canonical strings before
 * calling this policy. A malformed record or a tenant mismatch denies access.
 *
 * This policy is not an API route and does not itself execute a database query.
 */
export function areAccountsBlockedByRecords(records, tenantId, accountAId, accountBId) {
  try {
    if (!Array.isArray(records) ||
        ![tenantId, accountAId, accountBId].every((value) =>
          typeof value === "string" && value.trim() !== "")) {
      return true;
    }

    if (Object.getPrototypeOf(records) !== Array.prototype) return true;
    const lengthDescriptor = Object.getOwnPropertyDescriptor(records, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0) return true;
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(records);
    if (keys.length !== length + 1 || keys.some((key) => key !== "length" &&
        (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) {
      return true;
    }

    for (let index = 0; index < length; index += 1) {
      const itemDescriptor = Object.getOwnPropertyDescriptor(records, String(index));
      if (!itemDescriptor || !Object.hasOwn(itemDescriptor, "value") ||
          !itemDescriptor.enumerable || !isPlainRecord(itemDescriptor.value)) {
        return true;
      }

      const record = itemDescriptor.value;
      const recordTenantId = readRequiredString(record, "tenantId");
      const blockerId = readRequiredString(record, "blockerId");
      const blockedAccountId = readRequiredString(record, "blockedAccountId");

      if (!recordTenantId || !blockerId || !blockedAccountId) return true;
      if (recordTenantId !== tenantId) return true;

      if ((blockerId === accountAId && blockedAccountId === accountBId) ||
          (blockerId === accountBId && blockedAccountId === accountAId)) {
        return true;
      }
    }

    return false;
  } catch {
    // Hostile Proxy reflection traps and revoked proxies must deny access,
    // never turn a failed block lookup into an unhandled request or clearance.
    return true;
  }
}
