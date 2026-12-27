const LIMITS = Object.freeze({ categories: 64, holdIds: 100, blockers: 100, approvals: 50 });
const KEYS = Object.keys(LIMITS);

function snapshotCounts(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new TypeError();
    const keys = Reflect.ownKeys(value);
    if (keys.length !== KEYS.length || keys.some((key) => typeof key !== "string" || !KEYS.includes(key))) throw new TypeError();
    const counts = Object.create(null);
    for (const key of KEYS) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError();
      counts[key] = descriptor.value;
    }
    return counts;
  } catch {
    throw new TypeError("ERASURE_PLAN_COLLECTION_COUNTS_INVALID");
  }
}

/** Resource bounds for persisted erasure-plan preview collections. */
export function assertErasurePlanCollectionBounds(value) {
  const counts = snapshotCounts(value);
  for (const key of KEYS) {
    if (!Number.isSafeInteger(counts[key]) || counts[key] < 0) {
      throw new TypeError("ERASURE_PLAN_COLLECTION_COUNT_INVALID");
    }
    if (counts[key] > LIMITS[key]) {
      throw new RangeError(`ERASURE_PLAN_${key.toUpperCase()}_LIMIT_EXCEEDED`);
    }
  }
  return true;
}
