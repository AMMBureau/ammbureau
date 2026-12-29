const DUPLICATE_FIELDS = Object.freeze([
  Object.freeze({ key: "journalId", name: "journalId" }),
  Object.freeze({ key: "idempotencyKey", name: "idempotencyKey" }),
  Object.freeze({ key: "reversalOfJournalId", name: "reversalOfJournalId", stringOnly: true }),
]);

function safeSnapshot(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key)) ||
        required.some(key => !keys.includes(key))) throw new Error();
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}

/**
 * Build read-only, tenant-scoped aggregation pipelines for duplicate detection.
 * The projection deliberately omits tenant IDs and journal/business identifiers.
 */
export function buildFinanceJournalDuplicatePreflightPipelines() {
  return DUPLICATE_FIELDS.map(({ key, stringOnly }) => {
    const match = stringOnly ? { [key]: { $type: "string" } } : {};
    return Object.freeze({
      check: key,
      pipeline: Object.freeze([
        Object.freeze({ $match: Object.freeze(match) }),
        Object.freeze({
          $group: Object.freeze({
            _id: Object.freeze({ tenantId: "$tenantId", value: "$" + key }),
            duplicateCount: { $sum: 1 },
          }),
        }),
        Object.freeze({ $match: Object.freeze({ duplicateCount: { $gt: 1 } }) }),
        Object.freeze({ $project: Object.freeze({ _id: 0, duplicateGroup: { $literal: true } }) }),
      ]),
    });
  });
}

/**
 * Evaluate aggregate preflight counts and explicit operational evidence.
 * This is a gate/report only: it never creates indexes or mutates journal rows.
 */
export function evaluateFinanceJournalIndexMigrationPreflight(input) {
  const value = safeSnapshot(input, [
    "journalIdDuplicateGroups",
    "idempotencyKeyDuplicateGroups",
    "reversalDuplicateGroups",
    "documentsMissingTenantId",
    "existingIndexDefinitionsVerified",
    "backupVerified",
  ], [
    "journalIdDuplicateGroups",
    "idempotencyKeyDuplicateGroups",
    "reversalDuplicateGroups",
    "documentsMissingTenantId",
    "existingIndexDefinitionsVerified",
    "backupVerified",
  ], "FMP_INDEX_PREFLIGHT_INPUT_INVALID");

  const counts = [
    value.journalIdDuplicateGroups,
    value.idempotencyKeyDuplicateGroups,
    value.reversalDuplicateGroups,
    value.documentsMissingTenantId,
  ];
  if (counts.some(count => !Number.isSafeInteger(count) || count < 0) ||
      typeof value.existingIndexDefinitionsVerified !== "boolean" ||
      typeof value.backupVerified !== "boolean") {
    throw new TypeError("FMP_INDEX_PREFLIGHT_INPUT_INVALID");
  }

  const checks = [
    ["journal_id_duplicates", value.journalIdDuplicateGroups],
    ["idempotency_key_duplicates", value.idempotencyKeyDuplicateGroups],
    ["reversal_duplicates", value.reversalDuplicateGroups],
    ["documents_missing_tenant_id", value.documentsMissingTenantId],
  ];
  const blockers = checks.filter(([, count]) => count > 0).map(([code]) => code);
  if (!value.existingIndexDefinitionsVerified) blockers.push("existing_index_definitions_unverified");
  if (!value.backupVerified) blockers.push("verified_backup_missing");

  return Object.freeze({
    status: blockers.length === 0 ? "preflight_clear" : "blocked",
    duplicateGroupCounts: Object.freeze({
      journalId: value.journalIdDuplicateGroups,
      idempotencyKey: value.idempotencyKeyDuplicateGroups,
      reversalOfJournalId: value.reversalDuplicateGroups,
    }),
    documentsMissingTenantId: value.documentsMissingTenantId,
    existingIndexDefinitionsVerified: value.existingIndexDefinitionsVerified,
    backupVerified: value.backupVerified,
    blockers: Object.freeze(blockers),
    migrationEligible: blockers.length === 0,
    indexCreationAuthorized: false,
    dataMutationPerformed: false,
    replicaSetConcurrencyVerificationRequired: true,
    explicitOperatorApprovalRequired: true,
  });
}
