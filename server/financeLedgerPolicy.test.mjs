import test from "node:test";
import assert from "node:assert/strict";
import { assertBalancedJournal } from "./financeLedgerPolicy.mjs";

const journal = (overrides = {}) => ({
  journalId: "journal-001",
  currency: "EUR",
  lines: [
    { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 12500 },
    { accountCode: "revenue", fundClass: "unrestricted", side: "credit", amountMinor: 12500 },
  ],
  ...overrides,
});

test("accepts a balanced journal and returns an immutable defensive snapshot", () => {
  const input = journal();
  const result = assertBalancedJournal(input);
  assert.equal(result.currency, "EUR");
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.lines), true);
  assert.equal(Object.isFrozen(result.lines[0]), true);
  input.lines[0].amountMinor = 1;
  assert.equal(result.lines[0].amountMinor, 12500);
});

test("rejects unbalanced entries, including cross-fund netting", () => {
  assert.throws(() => assertBalancedJournal(journal({ lines: [
    { accountCode: "cash", fundClass: "restricted", side: "debit", amountMinor: 100 },
    { accountCode: "revenue", fundClass: "unrestricted", side: "credit", amountMinor: 100 },
  ] })), /FUND_IMBALANCE/);
  assert.throws(() => assertBalancedJournal(journal({ lines: [
    { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 100 },
    { accountCode: "revenue", fundClass: "unrestricted", side: "credit", amountMinor: 99 },
  ] })), /FUND_IMBALANCE/);
});

test("rejects floating-point, zero, negative and unsafe minor-unit amounts", () => {
  for (const amountMinor of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, NaN, Infinity]) {
    assert.throws(() => assertBalancedJournal(journal({ lines: [
      { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor },
      { accountCode: "revenue", fundClass: "unrestricted", side: "credit", amountMinor: 1 },
    ] })), /LINE_INVALID/);
  }
});

test("rejects duplicate lines, invalid sides, currencies and malformed records", () => {
  assert.throws(() => assertBalancedJournal(journal({ lines: [
    { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 5 },
    { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 5 },
  ] })), /DUPLICATE_LINE/);
  assert.throws(() => assertBalancedJournal(journal({ lines: [
    { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 5 },
    { accountCode: "revenue", fundClass: "unrestricted", side: "refund", amountMinor: 5 },
  ] })), /LINE_INVALID/);
  for (const currency of ["eur", "EURO", "US$", ""]) {
    assert.throws(() => assertBalancedJournal(journal({ currency })), /CURRENCY_INVALID/);
  }
  assert.throws(() => assertBalancedJournal({ ...journal(), unexpected: true }), /JOURNAL_INVALID/);
});

test("journal snapshots never invoke get traps on journal, lines, or line records", () => {
  let getCalls = 0;
  const observeGets = value => new Proxy(value, {
    get(target, key, receiver) {
      getCalls += 1;
      return Reflect.get(target, key, receiver);
    },
  });
  const inputValue = journal({
    lines: observeGets(journal().lines.map(line => observeGets(line))),
  });
  const observed = observeGets(inputValue);

  const result = assertBalancedJournal(observed);
  assert.equal(result.journalId, "journal-001");
  assert.equal(result.lines.length, 2);
  assert.equal(getCalls, 0);
});

test("rejects aggregate overflow and sparse/accessor-backed/hostile line arrays", () => {
  assert.throws(() => assertBalancedJournal(journal({ lines: [
    { accountCode: "cash1", fundClass: "unrestricted", side: "debit", amountMinor: Number.MAX_SAFE_INTEGER },
    { accountCode: "cash2", fundClass: "unrestricted", side: "debit", amountMinor: 1 },
  ] })), /TOTAL_OVERFLOW/);
  const sparse = [];
  sparse.length = 2;
  assert.throws(() => assertBalancedJournal(journal({ lines: sparse })), /LINES_INVALID/);
  const lines = journal().lines;
  let calls = 0;
  Object.defineProperty(lines[0], "amountMinor", { enumerable: true, get() { calls += 1; return 12500; } });
  assert.throws(() => assertBalancedJournal(journal({ lines })), /LINES_INVALID/);
  assert.equal(calls, 0);
  const hostile = new Proxy(journal().lines, { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => assertBalancedJournal(journal({ lines: hostile })), /LINES_INVALID/);
});
