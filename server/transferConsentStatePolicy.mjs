const FIELDS = Object.freeze(["status", "capturedAt", "revokedAt", "revokedBy", "assessmentStatus", "instrument", "approvedAt"]);

function record(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError("TRANSFER_CONSENT_STATE_INVALID");
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) throw new TypeError("TRANSFER_CONSENT_STATE_INVALID");
  const keys = Reflect.ownKeys(value);
  if (keys.length !== FIELDS.length || keys.some((key) => typeof key !== "string" || !FIELDS.includes(key))) {
    throw new TypeError("TRANSFER_CONSENT_STATE_FIELDS_INVALID");
  }
  const snapshot = Object.create(null);
  for (const key of FIELDS) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
      throw new TypeError("TRANSFER_CONSENT_STATE_INVALID");
    }
    // Read the descriptor value, never the source object: Proxy get traps must
    // not be able to substitute consent status or timestamps after validation.
    snapshot[key] = descriptor.value;
  }
  return snapshot;
}

function time(value, field, optional = false) {
  if (optional && (value === null || value === undefined)) return null;
  let milliseconds = Number.NaN;
  if (value instanceof Date) {
    try { milliseconds = Date.prototype.getTime.call(value); } catch { milliseconds = Number.NaN; }
  } else if (typeof value === "string") {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed) && new Date(parsed).toISOString() === value) milliseconds = parsed;
  }
  if (!Number.isFinite(milliseconds)) throw new TypeError(`TRANSFER_CONSENT_${field.toUpperCase()}_INVALID`);
  return milliseconds;
}

/**
 * Validate consistency between consent capture, revocation and assessment approval.
 * This is a persistence invariant, not a substitute for authenticated consent
 * capture, revocation authorization, or a durable audit event.
 */
export function assertTransferConsentLifecycle(input) {
  const value = record(input);
  if (!["valid", "revoked", "expired"].includes(value.status)) {
    throw new TypeError("TRANSFER_CONSENT_STATUS_INVALID");
  }
  const capturedAt = time(value.capturedAt, "captured_at");
  const revokedAt = time(value.revokedAt, "revoked_at", true);
  const approvedAt = time(value.approvedAt, "approved_at", true);
  const hasRevoker = typeof value.revokedBy === "string" && value.revokedBy.trim().length > 0;
  if (value.revokedBy !== null && value.revokedBy !== undefined && !hasRevoker) {
    throw new TypeError("TRANSFER_CONSENT_REVOKER_INVALID");
  }

  if (value.status === "revoked") {
    if (revokedAt === null || !hasRevoker) throw new Error("TRANSFER_CONSENT_REVOCATION_EVIDENCE_INCOMPLETE");
    if (revokedAt < capturedAt) throw new Error("TRANSFER_CONSENT_REVOCATION_PRECEDES_CAPTURE");
  } else if (revokedAt !== null || hasRevoker) {
    throw new Error("TRANSFER_CONSENT_REVOCATION_STATE_MISMATCH");
  }

  if (value.assessmentStatus === "approved" && value.instrument === "explicit-consent") {
    if (value.status !== "valid") throw new Error("TRANSFER_CONSENT_NOT_VALID_FOR_APPROVAL");
    if (approvedAt === null || capturedAt > approvedAt) {
      throw new Error("TRANSFER_CONSENT_CAPTURED_AFTER_APPROVAL");
    }
  }
  return true;
}
