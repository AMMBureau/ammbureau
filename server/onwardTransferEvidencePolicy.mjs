const POLICY_ERROR_CODES = new WeakMap();

function policyError(code) {
  const error = new TypeError(code);
  POLICY_ERROR_CODES.set(error, code);
  return error;
}

const EDGE_FIELDS = new Set([
  "destinationCountry", "recipientId", "instrument", "legalBasis",
  "legalRuleSetVersion", "safeguardEvidenceId", "approvedBy", "approvedAt",
  "requiresExplicitConsent", "consentRecordId", "consentNoticeVersion", "consentCapturedAt",
]);

function snapshotEdges(edges) {
  try {
    if (!Array.isArray(edges) || Object.getPrototypeOf(edges) !== Array.prototype) throw new TypeError("ONWARD_TRANSFER_EDGES_INVALID");
    const lengthDescriptor = Object.getOwnPropertyDescriptor(edges, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 || lengthDescriptor.value > 50) {
      throw new TypeError("ONWARD_TRANSFER_EDGES_INVALID");
    }
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(edges);
    const snapshot = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(edges, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError("ONWARD_TRANSFER_EDGES_INVALID");
      snapshot.push(descriptor.value);
    }
    for (const key of keys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length) throw new TypeError("ONWARD_TRANSFER_EDGES_INVALID");
    }
    return snapshot;
  } catch {
    throw new TypeError("ONWARD_TRANSFER_EDGES_INVALID");
  }
}

function plainRecord(value, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw policyError(code);
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new TypeError(code);
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string" || !EDGE_FIELDS.has(key)) throw new TypeError(code);
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError(code);
      Object.defineProperty(snapshot, key, { value: descriptor.value, enumerable: true, writable: false, configurable: false });
    }
    return snapshot;
  } catch (error) {
    if (POLICY_ERROR_CODES.get(error) === code) throw error;
    throw policyError(code);
  }
}

function text(value, field, max = 256) {
  if (typeof value !== "string" || value.length === 0 || value.length > max || value.trim() !== value || /[\p{Cc}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\p{Zl}\p{Zp}]/u.test(value)) {
    throw new TypeError(`ONWARD_TRANSFER_${field.toUpperCase()}_INVALID`);
  }
  return value;
}

function canonicalTime(value, field) {
  let time = Number.NaN;
  if (typeof value === "string") {
    time = Date.parse(value);
    if (Number.isFinite(time) && new Date(time).toISOString() !== value) time = Number.NaN;
  } else if (value instanceof Date) {
    try { time = Date.prototype.getTime.call(value); } catch { time = Number.NaN; }
  }
  if (!Number.isFinite(time)) throw new TypeError(`ONWARD_TRANSFER_${field.toUpperCase()}_INVALID`);
  return time;
}

/**
 * Validate each onward-transfer edge as independently evidenced.
 * The requiresExplicitConsent flag must come from a current, counsel-reviewed
 * jurisdiction rule evaluation; this helper does not decide the applicable law.
 */
export function assertOnwardTransferEvidence(edges, originCountry) {
  edges = snapshotEdges(edges);
  const origin = text(originCountry, "origin_country", 3).toUpperCase();
  if (!/^[A-Z]{2,3}$/.test(origin)) throw new TypeError("ONWARD_TRANSFER_ORIGIN_COUNTRY_INVALID");
  const seen = new Set();

  for (let index = 0; index < edges.length; index += 1) {
    const edge = plainRecord(edges[index], "ONWARD_TRANSFER_EDGE_INVALID");
    for (const field of ["destinationCountry", "recipientId", "instrument", "legalBasis", "legalRuleSetVersion", "safeguardEvidenceId", "approvedBy", "approvedAt", "requiresExplicitConsent"]) {
      if (!Object.hasOwn(edge, field)) throw new TypeError("ONWARD_TRANSFER_EDGE_EVIDENCE_INCOMPLETE");
    }
    const destination = text(edge.destinationCountry, "destination_country", 3).toUpperCase();
    if (!/^[A-Z]{2,3}$/.test(destination) || destination === origin) throw new Error("ONWARD_TRANSFER_DESTINATION_INVALID");
    const recipient = text(edge.recipientId, "recipient_id");
    const key = destination + "\\0" + recipient;
    if (seen.has(key)) throw new Error("ONWARD_TRANSFER_EDGE_DUPLICATE");
    seen.add(key);

    text(edge.instrument, "instrument", 96);
    text(edge.legalBasis, "legal_basis", 256);
    text(edge.legalRuleSetVersion, "legal_rule_set_version", 64);
    text(edge.safeguardEvidenceId, "safeguard_evidence_id", 128);
    text(edge.approvedBy, "approved_by", 128);
    const approvedAt = canonicalTime(edge.approvedAt, "approved_at");
    if (typeof edge.requiresExplicitConsent !== "boolean") throw new TypeError("ONWARD_TRANSFER_CONSENT_RULE_INVALID");

    const consentFields = ["consentRecordId", "consentNoticeVersion", "consentCapturedAt"];
    if (edge.requiresExplicitConsent) {
      for (const field of consentFields) if (!Object.hasOwn(edge, field)) throw new Error("ONWARD_TRANSFER_EXPLICIT_CONSENT_EVIDENCE_REQUIRED");
      text(edge.consentRecordId, "consent_record_id", 128);
      text(edge.consentNoticeVersion, "consent_notice_version", 128);
      if (canonicalTime(edge.consentCapturedAt, "consent_captured_at") > approvedAt) {
        throw new Error("ONWARD_TRANSFER_CONSENT_AFTER_APPROVAL");
      }
    } else if (consentFields.some((field) => Object.hasOwn(edge, field))) {
      throw new Error("ONWARD_TRANSFER_UNEXPECTED_CONSENT_EVIDENCE");
    }
  }
  return true;
}
