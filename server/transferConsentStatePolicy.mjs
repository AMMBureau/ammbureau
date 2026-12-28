const FIELDS = Object.freeze(["status", "capturedAt", "revokedAt", "revokedBy", "assessmentStatus", "instrument", "approvedAt"]);

function record(value) {
  try {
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
  } catch {
    // Normalize hostile Proxy reflection traps to a stable, fail-closed denial.
    throw new TypeError("TRANSFER_CONSENT_STATE_INVALID");
  }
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
  if (!["draft", "pending_review", "approved", "suspended", "revoked", "expired"].includes(value.assessmentStatus)) {
    throw new TypeError("TRANSFER_CONSENT_ASSESSMENT_STATUS_INVALID");
  }
  if (value.instrument !== null && value.instrument !== undefined &&
      !["adequacy", "approved-transfer-regulations", "standard-contractual-clauses", "binding-corporate-rules", "approved-transfer-instrument", "statutory-condition", "explicit-consent"].includes(value.instrument)) {
    throw new TypeError("TRANSFER_CONSENT_INSTRUMENT_INVALID");
  }
  const capturedAt = time(value.capturedAt, "captured_at");
  const revokedAt = time(value.revokedAt, "revoked_at", true);
  const approvedAt = time(value.approvedAt, "approved_at", true);
  const hasRevoker = typeof value.revokedBy === "string" && value.revokedBy.length > 0 &&
    value.revokedBy.length <= 128 && value.revokedBy.trim() === value.revokedBy && !/[\p{Cc}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\p{Zl}\p{Zp}]/u.test(value.revokedBy);
  if (value.revokedBy !== null && value.revokedBy !== undefined && !hasRevoker) {
    throw new TypeError("TRANSFER_CONSENT_REVOKER_INVALID");
  }

  if (value.status === "revoked") {
    if (revokedAt === null || !hasRevoker) throw new Error("TRANSFER_CONSENT_REVOCATION_EVIDENCE_INCOMPLETE");
    if (revokedAt < capturedAt) throw new Error("TRANSFER_CONSENT_REVOCATION_PRECEDES_CAPTURE");
  } else if (revokedAt !== null || hasRevoker) {
    throw new Error("TRANSFER_CONSENT_REVOCATION_STATE_MISMATCH");
  }

  if (value.assessmentStatus === "approved" && approvedAt === null) {
    throw new Error("TRANSFER_CONSENT_APPROVAL_TIMESTAMP_REQUIRED");
  }

  if (value.assessmentStatus === "approved" && value.instrument === "explicit-consent") {
    if (value.status !== "valid") throw new Error("TRANSFER_CONSENT_NOT_VALID_FOR_APPROVAL");
    if (capturedAt > approvedAt) {
      throw new Error("TRANSFER_CONSENT_CAPTURED_AFTER_APPROVAL");
    }
  }
  return true;
}
