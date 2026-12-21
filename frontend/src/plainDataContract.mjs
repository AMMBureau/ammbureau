/** Reject inherited and accessor-backed records at lifecycle trust boundaries. */
export function assertPlainDataRecord(value, field = "record") {
  const label = String(field).replace(/[^a-z0-9]+/gi, "_").toUpperCase();
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError(`INVALID_${label}_RECORD`);
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError(`INVALID_${label}_RECORD`);
  }
  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !Object.hasOwn(descriptor, "value")) {
      throw new TypeError(`ACCESSOR_${label}_REJECTED`);
    }
  }
  return value;
}

export function assertDenseDataArray(value, field = "array") {
  const label = String(field).replace(/[^a-z0-9]+/gi, "_").toUpperCase();
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    throw new TypeError(`INVALID_${label}`);
  }
  const keys = Reflect.ownKeys(value);
  if (keys.length !== value.length + 1 || !keys.includes("length")) {
    throw new TypeError(`INVALID_${label}`);
  }
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !Object.hasOwn(descriptor, "value")) {
      throw new TypeError(`INVALID_${label}`);
    }
  }
  return value;
}
