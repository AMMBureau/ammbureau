const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CURRENCY = /^[A-Z]{3}$/;
const TYPES = new Set(["donation", "grant", "sponsorship", "in_kind", "recoverable_grant"]);
const STATUSES = new Set(["proposed", "evidence_pending", "received_unreconciled", "reconciled", "held", "rejected", "reversed"]);
const INTAKE_KEYS = ["contributionId", "tenantId", "partnerId", "agreementId", "packageId", "packageVersion", "contributionType", "currency", "amountMinor", "status", "sourceReference", "receivedAt", "evidenceRefs", "restrictionCode", "recordedBy"];
const RECONCILIATION_KEYS = ["tenantId", "contributionId", "contributionStatus", "currency", "expectedAmountMinor", "observedAmountMinor", "sourceReference", "statementEvidenceRef", "recordedBy", "reconciledBy"];
const REVERSAL_KEYS = ["tenantId", "contributionId", "originalStatus", "currency", "originalAmountMinor", "reversalAmountMinor", "sourceReference", "reversalEvidenceRef", "reasonCode", "recordedBy", "reversedBy"];

function snapshot(input, keys, code) {
  try {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error();
    const proto = Object.getPrototypeOf(input);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const own = Reflect.ownKeys(input);
    if (own.length !== keys.length || own.some(k => typeof k !== "string" || !keys.includes(k))) throw new Error();
    const out = Object.create(null);
    for (const key of keys) {
      const d = Object.getOwnPropertyDescriptor(input, key);
      if (!d || !Object.hasOwn(d, "value") || !d.enumerable) throw new Error();
      out[key] = d.value;
    }
    return out;
  } catch {
    throw new TypeError(code);
  }
}
function id(value, code) {
  if (typeof value !== "string" || !ID.test(value)) throw new TypeError(code);
  return value;
}
function amount(value, code) {
  if (!Number.isSafeInteger(value) || value <= 0) throw new TypeError(code);
  return value;
}
function evidenceList(value, code) {
  try {
    if (!Array.isArray(value) || value.length < 1 || value.length > 20) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.length !== value.length + 1 || !keys.includes("length")) throw new Error();
    const result = [];
    for (let i = 0; i < value.length; i += 1) {
      const d = Object.getOwnPropertyDescriptor(value, String(i));
      if (!d || !Object.hasOwn(d, "value") || !d.enumerable) throw new Error();
      result.push(id(d.value, code));
    }
    if (new Set(result).size !== result.length) throw new Error();
    return Object.freeze(result);
  } catch {
    throw new TypeError(code);
  }
}
function canonicalTimestamp(value, code) {
  if (typeof value !== "string" || value.length !== 24 ||
      !Number.isFinite(Date.parse(value)) || new Date(Date.parse(value)).toISOString() !== value) {
    throw new TypeError(code);
  }
  return value;
}

/**
 * ACC intake validation only. A source reference and evidence identifiers are
 * references to separately retained evidence; this function cannot verify a
 * payment provider, bank statement, asset transfer or legal acceptance.
 */
export function assertContributionIntakeSnapshot(input) {
  const v = snapshot(input, INTAKE_KEYS, "FMP_ACC_INTAKE_INVALID");
  for (const key of ["contributionId", "tenantId", "partnerId", "agreementId", "packageId", "sourceReference", "recordedBy"]) {
    id(v[key], "FMP_ACC_REFERENCE_INVALID");
  }
  if (!Number.isSafeInteger(v.packageVersion) || v.packageVersion < 1) throw new TypeError("FMP_ACC_PACKAGE_VERSION_INVALID");
  if (!TYPES.has(v.contributionType)) throw new TypeError("FMP_ACC_TYPE_INVALID");
  if (typeof v.currency !== "string" || !CURRENCY.test(v.currency)) throw new TypeError("FMP_ACC_CURRENCY_INVALID");
  amount(v.amountMinor, "FMP_ACC_AMOUNT_INVALID");
  if (!STATUSES.has(v.status)) throw new TypeError("FMP_ACC_STATUS_INVALID");
  if (v.restrictionCode !== null) id(v.restrictionCode, "FMP_ACC_RESTRICTION_INVALID");
  const refs = v.evidenceRefs === null ? null : evidenceList(v.evidenceRefs, "FMP_ACC_EVIDENCE_INVALID");
  if (["received_unreconciled", "reconciled", "reversed"].includes(v.status)) {
    if (!refs || !v.receivedAt) throw new Error("FMP_ACC_RECEIPT_EVIDENCE_REQUIRED");
    canonicalTimestamp(v.receivedAt, "FMP_ACC_RECEIVED_AT_INVALID");
  } else if (v.receivedAt !== null) {
    canonicalTimestamp(v.receivedAt, "FMP_ACC_RECEIVED_AT_INVALID");
  }
  if (v.status === "reconciled" && !refs) throw new Error("FMP_ACC_RECONCILIATION_REQUIRED");
  if (v.contributionType === "grant" && !v.restrictionCode) throw new Error("FMP_ACC_GRANT_RESTRICTION_REQUIRED");
  if (v.contributionType === "in_kind" && !refs) throw new Error("FMP_ACC_IN_KIND_VALUATION_EVIDENCE_REQUIRED");
  return Object.freeze({
    ...v,
    evidenceRefs: refs,
    immutable: true,
    evidenceVerified: false,
    reconciliationVerified: false,
    liveFundsAcceptanceEnabled: false,
    receiptIssued: false,
    entitlementCreated: false,
    ledgerPostingCreated: false,
    payoutInstructionCreated: false,
  });
}

/** Exact-source reconciliation decision; does not execute or confirm a transfer. */
export function assertContributionReconciliation(input) {
  const v = snapshot(input, RECONCILIATION_KEYS, "FMP_ACC_RECONCILIATION_INVALID");
  for (const key of ["tenantId", "contributionId", "sourceReference", "statementEvidenceRef", "recordedBy", "reconciledBy"]) {
    id(v[key], "FMP_ACC_RECONCILIATION_REFERENCE_INVALID");
  }
  if (v.recordedBy === v.reconciledBy) throw new Error("FMP_ACC_INDEPENDENT_RECONCILER_REQUIRED");
  if (v.contributionStatus !== "received_unreconciled") throw new Error("FMP_ACC_NOT_RECONCILABLE");
  if (typeof v.currency !== "string" || !CURRENCY.test(v.currency)) throw new TypeError("FMP_ACC_CURRENCY_INVALID");
  amount(v.expectedAmountMinor, "FMP_ACC_EXPECTED_AMOUNT_INVALID");
  amount(v.observedAmountMinor, "FMP_ACC_OBSERVED_AMOUNT_INVALID");
  if (v.expectedAmountMinor !== v.observedAmountMinor) throw new Error("FMP_ACC_AMOUNT_MISMATCH");
  return Object.freeze({
    tenantId: v.tenantId,
    contributionId: v.contributionId,
    sourceReference: v.sourceReference,
    currency: v.currency,
    reconciledAmountMinor: v.observedAmountMinor,
    statementEvidenceRef: v.statementEvidenceRef,
    status: "reconciled",
    reconciliationVerified: true,
    liveFundsAcceptanceEnabled: false,
    receiptIssued: false,
    entitlementCreated: false,
    ledgerPostingCreated: false,
    payoutInstructionCreated: false,
  });
}

/** Reversal is an append-only, separately evidenced decision, never an overwrite. */
export function assertContributionReversal(input) {
  const v = snapshot(input, REVERSAL_KEYS, "FMP_ACC_REVERSAL_INVALID");
  for (const key of ["tenantId", "contributionId", "sourceReference", "reversalEvidenceRef", "reasonCode", "recordedBy", "reversedBy"]) {
    id(v[key], "FMP_ACC_REVERSAL_REFERENCE_INVALID");
  }
  if (v.originalStatus !== "reconciled") throw new Error("FMP_ACC_REVERSAL_REQUIRES_RECONCILED_ORIGINAL");
  if (v.recordedBy === v.reversedBy) throw new Error("FMP_ACC_INDEPENDENT_REVERSER_REQUIRED");
  if (typeof v.currency !== "string" || !CURRENCY.test(v.currency)) throw new TypeError("FMP_ACC_CURRENCY_INVALID");
  amount(v.originalAmountMinor, "FMP_ACC_ORIGINAL_AMOUNT_INVALID");
  amount(v.reversalAmountMinor, "FMP_ACC_REVERSAL_AMOUNT_INVALID");
  if (v.reversalAmountMinor > v.originalAmountMinor) throw new Error("FMP_ACC_REVERSAL_EXCEEDS_ORIGINAL");
  return Object.freeze({
    tenantId: v.tenantId,
    contributionId: v.contributionId,
    sourceReference: v.sourceReference,
    currency: v.currency,
    reversalAmountMinor: v.reversalAmountMinor,
    reasonCode: v.reasonCode,
    status: "reversal_proposed",
    appendOnly: true,
    originalRecordChanged: false,
    liveFundsAcceptanceEnabled: false,
    ledgerReversalPosted: false,
    payoutInstructionCreated: false,
  });
}
