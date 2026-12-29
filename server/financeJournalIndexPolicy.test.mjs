import test from "node:test";
import assert from "node:assert/strict";
import { getFinanceJournalUniqueIndexSpecifications } from "./financeJournalIndexPolicy.mjs";

test("defines tenant-scoped unique journal and idempotency keys", () => {
  const indexes = getFinanceJournalUniqueIndexSpecifications();
  assert.deepEqual(indexes[0], {
    key: { tenantId: 1, journalId: 1 },
    options: { unique: true, name: "uniq_finance_journal_tenant_journal" },
  });
  assert.deepEqual(indexes[1], {
    key: { tenantId: 1, idempotencyKey: 1 },
    options: { unique: true, name: "uniq_finance_journal_tenant_idempotency" },
  });
});

test("defines one reversal per original journal within each tenant", () => {
  const [reversal] = getFinanceJournalUniqueIndexSpecifications().slice(2);
  assert.deepEqual(reversal, {
    key: { tenantId: 1, reversalOfJournalId: 1 },
    options: {
      unique: true,
      name: "uniq_finance_journal_tenant_single_reversal",
      partialFilterExpression: { reversalOfJournalId: { $type: "string" } },
    },
  });
});

test("returns independent mutable specs without mutating the canonical contract", () => {
  const first = getFinanceJournalUniqueIndexSpecifications();
  first[2].key.tenantId = -1;
  first[2].options.partialFilterExpression.reversalOfJournalId.$type = "number";
  const second = getFinanceJournalUniqueIndexSpecifications();
  assert.equal(second[2].key.tenantId, 1);
  assert.equal(second[2].options.partialFilterExpression.reversalOfJournalId.$type, "string");
});
