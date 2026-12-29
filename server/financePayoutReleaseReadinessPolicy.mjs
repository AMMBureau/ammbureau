const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CURRENCIES = new Set(["USD", "EUR", "GBP", "UGX", "KES", "TZS", "RWF", "NGN", "GHS", "ZAR"]);

function snapshot(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(k => typeof k !== "string" || !allowed.includes(k)) ||
        required.some(k => !keys.includes(k))) throw new Error();
    const out = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      out[key] = descriptor.value;
    }
    return out;
  } catch {
    throw new TypeError(code);
  }
}

function approvers(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new Error();
    const length = Object.getOwnPropertyDescriptor(value, "length")?.value;
    if (!Number.isSafeInteger(length) || length < 0 || length > 8 ||
        Reflect.ownKeys(value).length !== length + 1) throw new Error();
    const result = [];
    for (let i = 0; i < length; i += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(i));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable ||
          typeof descriptor.value !== "string" || !ID.test(descriptor.value)) throw new Error();
      result.push(descriptor.value);
    }
    return result;
  } catch {
    throw new TypeError("FMP_PAYOUT_APPROVERS_INVALID");
  }
}

/**
 * Read-only payout release gate. It never signs, queues or sends a payment.
 * Evidence booleans must be backed by authenticated, fresh source records in
 * the calling service; this function does not establish their truth.
 */
export function evaluateFinancePayoutReleaseReadiness(input) {
  const fields = [
    "tenantId", "payoutId", "partnerId", "currency", "amountMinor",
    "walletOwnershipVerified", "walletDestinationAllowlisted",
    "partnerAgreementActive", "beneficiaryDueDiligenceVerified",
    "sanctionsScreeningClear", "jurisdictionPermitsPayout",
    "taxTreatmentVerified", "fundsAvailableAndReconciled",
    "revenueAttributionVerified", "roiCalculationApproved",
    "periodCloseControlsSatisfied", "disputeCheckClear",
    "idempotencyReservationAvailable", "auditChainWritable",
    "approvalActorIds",
  ];
  const value = snapshot(input, fields, fields, "FMP_PAYOUT_READINESS_INPUT_INVALID");
  if (typeof value.tenantId !== "string" || !ID.test(value.tenantId) ||
      typeof value.payoutId !== "string" || !ID.test(value.payoutId) ||
      typeof value.partnerId !== "string" || !ID.test(value.partnerId) ||
      !CURRENCIES.has(value.currency) ||
      !Number.isSafeInteger(value.amountMinor) || value.amountMinor < 1) {
    throw new TypeError("FMP_PAYOUT_READINESS_AMOUNT_OR_ID_INVALID");
  }
  const evidenceFields = fields.slice(5, -1);
  for (const field of evidenceFields) {
    if (typeof value[field] !== "boolean") throw new TypeError("FMP_PAYOUT_READINESS_EVIDENCE_INVALID");
  }
  const approvalIds = approvers(value.approvalActorIds);
  const distinctApprovers = new Set(approvalIds);
  const blockers = [];
  for (const field of evidenceFields) {
    if (!value[field]) blockers.push(field.replace(/[A-Z]/g, c => "_" + c.toLowerCase()));
  }
  if (distinctApprovers.size < 2) blockers.push("independent_dual_approval_missing");
  return Object.freeze({
    tenantId: value.tenantId,
    payoutId: value.payoutId,
    eligibleForControlledRelease: blockers.length === 0,
    blockers: Object.freeze(blockers),
    distinctApprovalCount: distinctApprovers.size,
    paymentQueued: false,
    paymentSigned: false,
    paymentSent: false,
    walletDebited: false,
    explicitReleaseCommandRequired: true,
    authenticatedEvidenceLookupRequired: true,
    atomicIdempotencyReservationRequired: true,
    immutableAuditReceiptRequired: true,
  });
}
