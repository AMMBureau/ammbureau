import { assertBalancedJournal } from "./financeLedgerPolicy.mjs";

const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;

function snapshotInput(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const keys = Reflect.ownKeys(value);
    const expected = ["originalJournal", "reversalJournalId", "reasonCode"];
    if (keys.length !== expected.length || keys.some(key => typeof key !== "string" || !expected.includes(key))) return null;
    const result = Object.create(null);
    for (const key of expected) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    return null;
  }
}

/**
 * Builds an exact, balanced reversal candidate for a previously validated journal.
 * This is a pure contract: it does not persist, post, settle or authorize a journal.
 * Corrections must be represented by a separate reversal and a separately reviewed
 * replacement journal; historical journal snapshots are never mutated.
 */
export function buildJournalReversal(input) {
  const value = snapshotInput(input);
  if (!value) throw new TypeError("FMP_REVERSAL_INPUT_INVALID");

  const original = assertBalancedJournal(value.originalJournal);
  if (typeof value.reversalJournalId !== "string" || !ID.test(value.reversalJournalId)) {
    throw new TypeError("FMP_REVERSAL_ID_INVALID");
  }
  if (value.reversalJournalId === original.journalId) {
    throw new Error("FMP_REVERSAL_ID_MUST_DIFFER");
  }
  if (typeof value.reasonCode !== "string" || !ID.test(value.reasonCode)) {
    throw new TypeError("FMP_REVERSAL_REASON_REQUIRED");
  }

  const reversal = assertBalancedJournal({
    journalId: value.reversalJournalId,
    currency: original.currency,
    lines: original.lines.map(line => ({
      accountCode: line.accountCode,
      fundClass: line.fundClass,
      side: line.side === "debit" ? "credit" : "debit",
      amountMinor: line.amountMinor,
    })),
  });

  return Object.freeze({
    correctionKind: "reversal",
    originalJournalId: original.journalId,
    reasonCode: value.reasonCode,
    journal: reversal,
    originalJournalPreserved: true,
    persisted: false,
    posted: false,
    payoutInstructionCreated: false,
  });
}
