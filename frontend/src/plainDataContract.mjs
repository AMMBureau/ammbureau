/** Reject inherited, accessor-backed and trap-throwing values at lifecycle trust boundaries. */
export function assertPlainDataRecord(value, field = "record") {
  const label = String(field).replace(/[^a-z0-9]+/gi, "_").toUpperCase();
  try {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      throw new TypeError(`INVALID_${label}_RECORD`);
    }
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new TypeError(`INVALID_${label}_RECORD`);
    }
    for (const key of Reflect.ownKeys(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new TypeError(`ACCESSOR_${label}_REJECTED`);
      }
    }
    return value;
  } catch (error) {
    if (error instanceof TypeError && /^INVALID_|^ACCESSOR_/.test(error.message)) throw error;
    throw new TypeError(`INVALID_${label}_RECORD`);
  }
}

export function assertDenseDataArray(value, field = "array") {
  const label = String(field).replace(/[^a-z0-9]+/gi, "_").toUpperCase();
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
      throw new TypeError(`INVALID_${label}`);
    }
    const keys = Reflect.ownKeys(value);
    if (keys.length !== value.length + 1 || !keys.includes("length")) {
      throw new TypeError(`INVALID_${label}`);
    }
    for (let index = 0; index < value.length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new TypeError(`INVALID_${label}`);
      }
    }
    return value;
  } catch {
    throw new TypeError(`INVALID_${label}`);
  }
}

/**
 * Return a detached, null-prototype snapshot of a plain data record.
 * Unlike assertPlainDataRecord, callers may safely read or spread this result:
 * no subsequent property access reaches the original object or its Proxy traps.
 */
export function snapshotPlainDataRecord(value, field = "record") {
  const label = String(field).replace(/[^a-z0-9]+/gi, "_").toUpperCase();
  try {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      throw new TypeError(`INVALID_${label}_RECORD`);
    }
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new TypeError(`INVALID_${label}_RECORD`);
    }
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw new TypeError(`ACCESSOR_${label}_REJECTED`);
      }
      Object.defineProperty(snapshot, key, {
        value: descriptor.value,
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    return snapshot;
  } catch (error) {
    if (error instanceof TypeError && /^(INVALID_|ACCESSOR_)/.test(error.message)) throw error;
    throw new TypeError(`INVALID_${label}_RECORD`);
  }
}
