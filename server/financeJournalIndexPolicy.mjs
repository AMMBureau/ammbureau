const INDEXES = [
  {
    key: { tenantId: 1, journalId: 1 },
    options: { unique: true, name: "uniq_finance_journal_tenant_journal" },
  },
  {
    key: { tenantId: 1, idempotencyKey: 1 },
    options: { unique: true, name: "uniq_finance_journal_tenant_idempotency" },
  },
  {
    key: { tenantId: 1, reversalOfJournalId: 1 },
    options: {
      unique: true,
      name: "uniq_finance_journal_tenant_single_reversal",
      partialFilterExpression: { reversalOfJournalId: { $type: "string" } },
    },
  },
];

function freezeRecord(value) {
  for (const nested of Object.values(value)) {
    if (nested && typeof nested === "object" && !Object.isFrozen(nested)) freezeRecord(nested);
  }
  return Object.freeze(value);
}

for (const index of INDEXES) freezeRecord(index);

/**
 * Canonical unique-index contract for FinanceJournal persistence.
 * Deployment/migration code must apply these specs and verify existing data
 * before enabling concurrent journal writes; this module does not connect to MongoDB.
 */
export function getFinanceJournalUniqueIndexSpecifications() {
  return INDEXES.map(index => ({
    key: { ...index.key },
    options: {
      ...index.options,
      ...(index.options.partialFilterExpression ? {
        partialFilterExpression: {
          reversalOfJournalId: { $type: "string" },
        },
      } : {}),
    },
  }));
}
