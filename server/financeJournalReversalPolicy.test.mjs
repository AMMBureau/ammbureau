import test from "node:test";
import assert from "node:assert/strict";
import { buildJournalReversal } from "./financeJournalReversalPolicy.mjs";

const original = () => ({
  journalId: "journal-original",
  currency: "EUR",
  lines: [
    { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 12500 },
    { accountCode: "revenue", fundClass: "unrestricted", side: "credit", amountMinor: 12500 },
    { accountCode: "restricted-cash", fundClass: "restricted-grant", side: "debit", amountMinor: 3000 },
    { accountCode: "grant-liability", fundClass: "restricted-grant", side: "credit", amountMinor: 3000 },
  ],
});

const request = (overrides = {}) => ({
  originalJournal: original(),
  reversalJournalId: "journal-reversal-001",
  reason: "Correct duplicate import",
  effectiveAt: "2026-12-29T12:00:00.000Z",
  ...overrides,
});

test("builds an append-only reversal with opposite sides, same amounts and same fund classes", () => {
  const result = buildJournalReversal(request());
  assert.equal(result.operation, "append_reversal");
  assert.equal(result.originalJournalId, "journal-original");
  assert.equal(result.reversalJournal.journalId, "journal-reversal-001");
  assert.equal(result.reversalJournal.currency, "EUR");
  assert.deepEqual(result.reversalJournal.lines, [
    { accountCode: "cash", fundClass: "unrestricted", side: "credit", amountMinor: 12500 },
    { accountCode: "revenue", fundClass: "unrestricted", side: "debit", amountMinor: 12500 },
    { accountCode: "restricted-cash", fundClass: "restricted-grant", side: "credit", amountMinor: 3000 },
    { accountCode: "grant-liability", fundClass: "restricted-grant", side: "debit", amountMinor: 3000 },
  ]);
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.reversalJournal), true);
  assert.equal(Object.isFrozen(result.reversalJournal.lines), true);
});

test("does not mutate the original and remains deterministic for the same request", () => {
  const input = request();
  const before = structuredClone(input.originalJournal);
  const first = buildJournalReversal(input);
  const second = buildJournalReversal(input);
  assert.deepEqual(first, second);
  assert.deepEqual(input.originalJournal, before);
});

test("rejects same journal ID, malformed IDs, weak reasons and invalid timestamps", () => {
  assert.throws(() => buildJournalReversal(request({
    reversalJournalId: "journal-original",
  })), /REVERSAL_ID_INVALID/);
  assert.throws(() => buildJournalReversal(request({ reversalJournalId: "../unsafe" })),
    /REVERSAL_ID_INVALID/);
  assert.throws(() => buildJournalReversal(request({ reason: "fix" })),
    /REVERSAL_REASON_INVALID/);
  assert.throws(() => buildJournalReversal(request({ effectiveAt: "2026-02-30T00:00:00.000Z" })),
    /REVERSAL_TIMESTAMP_INVALID/);
});

test("rejects unbalanced or cross-fund-invalid source journals", () => {
  const invalid = original();
  invalid.lines[0].amountMinor = 12501;
  assert.throws(() => buildJournalReversal(request({ originalJournal: invalid })),
    /FUND_IMBALANCE/);
});

test("rejects unknown fields and accessor-backed requests without invoking getters", () => {
  assert.throws(() => buildJournalReversal({ ...request(), extra: true }),
    /REVERSAL_REQUEST_INVALID/);
  let calls = 0;
  const input = request();
  Object.defineProperty(input, "reason", {
    enumerable: true,
    get() { calls += 1; return "Correct duplicate import"; },
  });
  assert.throws(() => buildJournalReversal(input), /REVERSAL_REQUEST_INVALID/);
  assert.equal(calls, 0);
});

test("rejects hostile request objects", () => {
  const hostile = new Proxy(request(), { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => buildJournalReversal(hostile), /REVERSAL_REQUEST_INVALID/);
});
