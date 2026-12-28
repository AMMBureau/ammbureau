const JOURNAL_KEYS = ["journalId", "currency", "lines"];
const LINE_KEYS = ["accountCode", "fundClass", "side", "amountMinor"];
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CURRENCY = /^[A-Z]{3}$/;

function snapshotRecord(value, keys) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const ownKeys = Reflect.ownKeys(value);
    if (ownKeys.length !== keys.length || ownKeys.some(key => typeof key !== "string" || !keys.includes(key))) return null;
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    return null;
  }
}

function snapshotLines(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 2 || lengthDescriptor.value > 500) return null;
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1 || keys.some(key => key !== "length" &&
      (typeof key !== "string" || !/^(0|[1-9]\\d*)$/.test(key) || Number(key) >= length))) return null;
    const lines = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
      const line = snapshotRecord(descriptor.value, LINE_KEYS);
      if (!line) return null;
      lines.push(line);
    }
    return lines;
  } catch {
    return null;
  }
}

/**
 * Validates a balanced, single-currency, fund-segregated journal in integer minor units.
 * Persistence, uniqueness, period close and transactional audit belong to the service layer.
 */
export function assertBalancedJournal(input) {
  const journal = snapshotRecord(input, JOURNAL_KEYS);
  if (!journal) throw new TypeError("FMP_JOURNAL_INVALID");
  if (typeof journal.journalId !== "string" || !IDENTIFIER.test(journal.journalId)) {
    throw new TypeError("FMP_JOURNAL_ID_INVALID");
  }
  if (typeof journal.currency !== "string" || !CURRENCY.test(journal.currency)) {
    throw new TypeError("FMP_JOURNAL_CURRENCY_INVALID");
  }
  const lines = snapshotLines(journal.lines);
  if (!lines) throw new TypeError("FMP_JOURNAL_LINES_INVALID");

  const totals = new Map();
  const seen = new Set();
  for (const line of lines) {
    if (typeof line.accountCode !== "string" || !IDENTIFIER.test(line.accountCode) ||
        typeof line.fundClass !== "string" || !IDENTIFIER.test(line.fundClass) ||
        !["debit", "credit"].includes(line.side) ||
        !Number.isSafeInteger(line.amountMinor) || line.amountMinor <= 0) {
      throw new TypeError("FMP_JOURNAL_LINE_INVALID");
    }
    const uniqueKey = JSON.stringify([line.accountCode, line.fundClass, line.side]);
    if (seen.has(uniqueKey)) throw new Error("FMP_JOURNAL_DUPLICATE_LINE");
    seen.add(uniqueKey);
    const current = totals.get(line.fundClass) ?? { debit: 0, credit: 0 };
    current[line.side] += line.amountMinor;
    if (!Number.isSafeInteger(current[line.side])) throw new RangeError("FMP_JOURNAL_TOTAL_OVERFLOW");
    totals.set(line.fundClass, current);
  }
  for (const total of totals.values()) {
    if (total.debit !== total.credit) throw new Error("FMP_JOURNAL_FUND_IMBALANCE");
  }
  return Object.freeze({
    journalId: journal.journalId,
    currency: journal.currency,
    lines: Object.freeze(lines.map(line => Object.freeze({ ...line }))),
  });
}
