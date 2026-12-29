const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const REQUIRED_BOOLEAN_EVIDENCE = [
  "backupVerified",
  "restoreRehearsalVerified",
  "auditChainVerified",
  "tenantIsolationVerified",
  "accountingApprovalVerified",
  "complianceApprovalVerified",
];

function snapshot(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key)) ||
        required.some(key => !keys.includes(key))) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      output[key] = descriptor.value;
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}

function canonicalDate(value) {
  if (typeof value !== "string") return false;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) && new Date(parsed).toISOString() === value;
}

function approvalIds(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new Error();
    const length = Object.getOwnPropertyDescriptor(value, "length")?.value;
    if (!Number.isSafeInteger(length) || length < 0 || length > 8) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1) throw new Error();
    const ids = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable ||
          typeof descriptor.value !== "string" || !ID.test(descriptor.value) ||
          ids.includes(descriptor.value)) throw new Error();
      ids.push(descriptor.value);
    }
    return ids;
  } catch {
    throw new TypeError("FMP_PERIOD_CLOSE_APPROVALS_INVALID");
  }
}

/**
 * Evaluate whether a tenant accounting period satisfies the evidence gates for
 * a controlled close. This is a read-only decision contract: it never closes a
 * period, posts journals, mutates balances or releases funds.
 */
export function evaluateFinancePeriodCloseReadiness(input) {
  const allowed = [
    "tenantId", "periodStart", "periodEnd",
    "openJournalCount", "unbalancedJournalCount", "pendingReversalCount",
    "unreconciledStatementLineCount", "unresolvedDisputeCount",
    "unapprovedEntryCount", ...REQUIRED_BOOLEAN_EVIDENCE, "approvalActorIds",
  ];
  const value = snapshot(input, allowed, allowed, "FMP_PERIOD_CLOSE_INPUT_INVALID");
  if (typeof value.tenantId !== "string" || !ID.test(value.tenantId) ||
      !canonicalDate(value.periodStart) || !canonicalDate(value.periodEnd) ||
      Date.parse(value.periodStart) >= Date.parse(value.periodEnd)) {
    throw new TypeError("FMP_PERIOD_CLOSE_PERIOD_INVALID");
  }
  const countFields = [
    "openJournalCount", "unbalancedJournalCount", "pendingReversalCount",
    "unreconciledStatementLineCount", "unresolvedDisputeCount", "unapprovedEntryCount",
  ];
  for (const field of countFields) {
    if (!Number.isSafeInteger(value[field]) || value[field] < 0) {
      throw new TypeError("FMP_PERIOD_CLOSE_COUNT_INVALID");
    }
  }
  for (const field of REQUIRED_BOOLEAN_EVIDENCE) {
    if (typeof value[field] !== "boolean") throw new TypeError("FMP_PERIOD_CLOSE_EVIDENCE_INVALID");
  }
  const approvals = approvalIds(value.approvalActorIds);
  const blockers = [];
  if (value.openJournalCount > 0) blockers.push("open_journals");
  if (value.unbalancedJournalCount > 0) blockers.push("unbalanced_journals");
  if (value.pendingReversalCount > 0) blockers.push("pending_reversals");
  if (value.unreconciledStatementLineCount > 0) blockers.push("unreconciled_statement_lines");
  if (value.unresolvedDisputeCount > 0) blockers.push("unresolved_disputes");
  if (value.unapprovedEntryCount > 0) blockers.push("unapproved_entries");
  for (const field of REQUIRED_BOOLEAN_EVIDENCE) {
    if (!value[field]) blockers.push(field.replace(/([A-Z])/g, "_$1").toLowerCase());
  }
  if (new Set(approvals).size < 2) blockers.push("dual_control_missing");

  return Object.freeze({
    tenantId: value.tenantId,
    periodStart: value.periodStart,
    periodEnd: value.periodEnd,
    eligibleForControlledClose: blockers.length === 0,
    blockers: Object.freeze(blockers),
    distinctApprovalCount: new Set(approvals).size,
    periodClosed: false,
    journalMutationPerformed: false,
    balanceMutationPerformed: false,
    fundMovementPerformed: false,
    explicitCloseCommandRequired: true,
  });
}
