import { assertBalancedJournal } from "./financeLedgerPolicy.mjs";

const REVERSAL_KEYS = ["originalJournal", "reversalJournalId", "reason", "effectiveAt"];
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;

function snapshotRecord(value, keys) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const ownKeys = Reflect.ownKeys(value);
    if (ownKeys.length !== keys.length ||
        ownKeys.some(key => typeof key !== "string" || !keys.includes(key))) return null;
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

function validTimestamp(value) {
  if (typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return false;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) && new Date(parsed).toISOString() === value;
}

/**
 * Constructs a balanced, fund-preserving reversal of an immutable journal snapshot.
 * The caller must persist the reversal as a new journal in the same database
 * transaction as its idempotency key and audit record. This policy does not persist.
 */
export function buildJournalReversal(input) {
  const request = snapshotRecord(input, REVERSAL_KEYS);
  if (!request) throw new TypeError("FMP_REVERSAL_REQUEST_INVALID");
  const original = assertBalancedJournal(request.originalJournal);
  if (typeof request.reversalJournalId !== "string" ||
      !IDENTIFIER.test(request.reversalJournalId) ||
      request.reversalJournalId === original.journalId) {
    throw new TypeError("FMP_REVERSAL_ID_INVALID");
  }
  if (typeof request.reason !== "string" || request.reason.trim() !== request.reason ||
      request.reason.length < 8 || request.reason.length > 500) {
    throw new TypeError("FMP_REVERSAL_REASON_INVALID");
  }
  if (!validTimestamp(request.effectiveAt)) {
    throw new TypeError("FMP_REVERSAL_TIMESTAMP_INVALID");
  }

  const reversalJournal = assertBalancedJournal({
    journalId: request.reversalJournalId,
    currency: original.currency,
    lines: original.lines.map(line => ({
      accountCode: line.accountCode,
      fundClass: line.fundClass,
      side: line.side === "debit" ? "credit" : "debit",
      amountMinor: line.amountMinor,
    })),
  });

  return Object.freeze({
    originalJournalId: original.journalId,
    reversalJournal,
    reason: request.reason,
    effectiveAt: request.effectiveAt,
    operation: "append_reversal",
  });
}
