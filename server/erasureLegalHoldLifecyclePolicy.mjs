const POLICY_ERRORS = new WeakMap();

function policyError(code) {
  const error = new TypeError(code);
  POLICY_ERRORS.set(error, code);
  return error;
}

const FIELDS = Object.freeze(["active","createdAt","expiresAt","releasedBy","releasedAt","releaseReason"]);

function snapshotRecord(record) {
  try {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      throw policyError("ERASURE_HOLD_RECORD_REQUIRED");
    }
    const prototype = Object.getPrototypeOf(record);
    if (prototype !== Object.prototype && prototype !== null) {
      throw policyError("ERASURE_HOLD_RECORD_MUST_BE_PLAIN");
    }
    const keys = Reflect.ownKeys(record);
    if (keys.some((key) => typeof key !== "string" || !FIELDS.includes(key))) {
      throw policyError("ERASURE_HOLD_FIELDS_INVALID");
    }
    const snapshot = Object.create(null);
    for (const key of FIELDS) {
      const descriptor = Object.getOwnPropertyDescriptor(record, key);
      if (!descriptor) {
        snapshot[key] = undefined;
        continue;
      }
      if (!Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
        throw policyError(`ERASURE_HOLD_FIELD_INVALID:${key}`);
      }
      snapshot[key] = descriptor.value;
    }
    return snapshot;
  } catch (error) {
    // WeakMap lookup never reads properties from an attacker-controlled thrown value.
    const code = POLICY_ERRORS.get(error);
    if (code && code.startsWith("ERASURE_HOLD_")) throw error;
    throw policyError("ERASURE_HOLD_RECORD_INVALID");
  }
}

function dateTime(value) {
  if (!(value instanceof Date)) return null;
  try {
    const time = Date.prototype.getTime.call(value);
    return Number.isFinite(time) ? time : null;
  } catch {
    return null;
  }
}
function present(value) { return value !== undefined && value !== null; }
function hasControlCharacters(value) {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 31 || code === 127) return true;
  }
  return false;
}

export function assertErasureLegalHoldLifecycle(record) {
  const state = snapshotRecord(record);
  if (typeof state.active !== "boolean") throw new TypeError("ERASURE_HOLD_ACTIVE_FLAG_INVALID");
  if (!present(state.createdAt)) throw new TypeError("ERASURE_HOLD_CREATED_AT_REQUIRED");
  const createdAtTime = dateTime(state.createdAt);
  if (createdAtTime === null) throw new TypeError("ERASURE_HOLD_CREATED_AT_INVALID");
  const expiresAtTime = present(state.expiresAt) ? dateTime(state.expiresAt) : null;
  if (present(state.expiresAt) && expiresAtTime === null) throw new TypeError("ERASURE_HOLD_EXPIRY_INVALID");
  if (present(state.expiresAt) && expiresAtTime < createdAtTime) throw new Error("ERASURE_HOLD_EXPIRY_PRECEDES_CREATION");

  const releaseParts = [present(state.releasedBy), present(state.releasedAt), present(state.releaseReason)];
  if (state.active && releaseParts.some(Boolean)) throw new Error("ACTIVE_ERASURE_HOLD_CANNOT_HAVE_RELEASE_EVIDENCE");
  if (!state.active && !releaseParts.every(Boolean)) throw new Error("RELEASED_ERASURE_HOLD_REQUIRES_COMPLETE_EVIDENCE");
  if (!state.active) {
    if (typeof state.releasedBy !== "string" || !state.releasedBy || state.releasedBy.length > 128 ||
        state.releasedBy.trim() !== state.releasedBy || hasControlCharacters(state.releasedBy)) {
      throw new TypeError("ERASURE_HOLD_RELEASE_ACTOR_INVALID");
    }
    const releasedAtTime = dateTime(state.releasedAt);
    if (releasedAtTime === null) throw new TypeError("ERASURE_HOLD_RELEASE_TIME_INVALID");
    if (typeof state.releaseReason !== "string" || state.releaseReason.trim() !== state.releaseReason ||
        state.releaseReason.length < 10 || state.releaseReason.length > 1000 || hasControlCharacters(state.releaseReason)) {
      throw new TypeError("ERASURE_HOLD_RELEASE_REASON_INVALID");
    }
    if (releasedAtTime < createdAtTime) throw new Error("ERASURE_HOLD_RELEASE_PRECEDES_CREATION");
  }
  return true;
}
