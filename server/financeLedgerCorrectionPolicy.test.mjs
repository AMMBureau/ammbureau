import test from "node:test";
import assert from "node:assert/strict";
import { buildJournalReversal } from "./financeLedgerCorrectionPolicy.mjs";

const original = () => ({
  journalId: "journal-original",
  currency: "EUR",
  lines: [
    { accountCode: "cash", fundClass: "restricted-grant", side: "debit", amountMinor: 12500 },
    { accountCode: "grant-liability", fundClass: "restricted-grant", side: "credit", amountMinor: 12500 },
    { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 3000 },
    { accountCode: "service-revenue", fundClass: "unrestricted", side: "credit", amountMinor: 3000 },
  ],
});

test("builds an exact fund-segregated reversal without mutating the original", () => {
  const input = original();
  const result = buildJournalReversal({
    originalJournal: input,
    reversalJournalId: "journal-reversal",
    reasonCode: "correction-approved",
  });
  assert.equal(result.correctionKind, "reversal");
  assert.equal(result.originalJournalId, "journal-original");
  assert.equal(result.journal.currency, "EUR");
  assert.deepEqual(result.journal.lines, [
    { accountCode: "cash", fundClass: "restricted-grant", side: "credit", amountMinor: 12500 },
    { accountCode: "grant-liability", fundClass: "restricted-grant", side: "debit", amountMinor: 12500 },
    { accountCode: "cash", fundClass: "unrestricted", side: "credit", amountMinor: 3000 },
    { accountCode: "service-revenue", fundClass: "unrestricted", side: "debit", amountMinor: 3000 },
  ]);
  assert.equal(result.persisted, false);
  assert.equal(result.posted, false);
  assert.equal(result.payoutInstructionCreated, false);
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.journal.lines[0]), true);
  assert.deepEqual(input, original());
});

test("rejects a reversal that reuses the original journal identifier", () => {
  assert.throws(() => buildJournalReversal({
    originalJournal: original(),
    reversalJournalId: "journal-original",
    reasonCode: "correction-approved",
  }), /FMP_REVERSAL_ID_MUST_DIFFER/);
});

test("rejects invalid, unbalanced or cross-fund-netted original journals", () => {
  const invalid = original();
  invalid.lines[0].amountMinor += 1;
  assert.throws(() => buildJournalReversal({
    originalJournal: invalid,
    reversalJournalId: "journal-reversal",
    reasonCode: "correction-approved",
  }), /FMP_JOURNAL_FUND_IMBALANCE/);
});

test("requires a stable reversal identifier and reason code", () => {
  for (const reversalJournalId of ["", "../reversal", "journal original", null]) {
    assert.throws(() => buildJournalReversal({
      originalJournal: original(),
      reversalJournalId,
      reasonCode: "correction-approved",
    }), /FMP_REVERSAL_ID_INVALID/);
  }
  for (const reasonCode of ["", "reason with spaces", null]) {
    assert.throws(() => buildJournalReversal({
      originalJournal: original(),
      reversalJournalId: "journal-reversal",
      reasonCode,
    }), /FMP_REVERSAL_REASON_REQUIRED/);
  }
});

test("rejects hostile input descriptors without invoking accessors", () => {
  let calls = 0;
  const input = {
    originalJournal: original(),
    reversalJournalId: "journal-reversal",
    reasonCode: "correction-approved",
  };
  Object.defineProperty(input, "reasonCode", {
    enumerable: true,
    get() { calls += 1; return "correction-approved"; },
  });
  assert.throws(() => buildJournalReversal(input), /FMP_REVERSAL_INPUT_INVALID/);
  assert.equal(calls, 0);
});
