import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { assertBalancedJournal } from "./financeLedgerPolicy.mjs";

const balanced = {
  journalId: "journal-1",
  currency: "UGX",
  lines: [
    { accountCode: "cash", fundClass: "restricted-grant-a", side: "debit", amountMinor: 10000 },
    { accountCode: "grant-income", fundClass: "restricted-grant-a", side: "credit", amountMinor: 10000 },
    { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 2500 },
    { accountCode: "donations", fundClass: "unrestricted", side: "credit", amountMinor: 2500 },
  ],
};

test("journal model validates integer-minor-unit balance separately for every fund", () => {
  assert.equal(assertBalancedJournal(balanced).journalId, "journal-1");
  assert.throws(() => assertBalancedJournal({
    ...balanced,
    lines: balanced.lines.map((line, index) => index === 0 ? { ...line, amountMinor: 10001 } : line),
  }), /FUND_IMBALANCE/);
});

test("persistent journal schema is tenant-scoped, immutable and idempotency constrained", async () => {
  const source = await readFile(new URL("./models/FinanceJournal.ts", import.meta.url), "utf8");
  assert.match(source, /tenantIsolationPlugin/);
  assert.match(source, /assertBalancedJournal/);
  assert.match(source, /idempotencyKey/);
  assert.match(source, /payloadHash/);
  assert.match(source, /ledgerMode:.*shadow/);
  assert.match(source, /effectiveAt/);
  assert.match(source, /tenantId: 1, journalId: 1.*unique: true/);
  assert.match(source, /tenantId: 1, idempotencyKey: 1.*unique: true/);
  assert.match(source, /tenantId: 1, reversalOfJournalId: 1/);
  assert.match(source, /tenant_unique_finance_journal_reversal/);
  assert.match(source, /partialFilterExpression: \{ reversalOfJournalId: \{ \$type: 'string' \} \}/);
  assert.match(source, /pre\('save'.*FINANCE_JOURNAL_APPEND_ONLY/s);
  assert.match(source, /insertMany/);
  assert.match(source, /bulkWrite/);
  assert.match(source, /versionKey: false/);
});
