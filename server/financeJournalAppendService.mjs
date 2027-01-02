import { createHash } from "node:crypto";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";
import { assertBalancedJournal } from "./financeLedgerPolicy.mjs";

const INPUT_KEYS = [
  "tenantScope", "actorId", "journalId", "idempotencyKey", "effectiveAt",
  "currency", "lines", "sourceType", "sourceId", "reversalOfJournalId", "reasonCode", "signal",
];
const DEPENDENCY_KEYS = [
  "connection", "runWithTenant", "AuditLog", "NotificationOutbox", "FinanceJournal",
  "authorizeJournalPosting", "assertPeriodOpen", "verifierTimeoutMs",
];
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const IDEMPOTENCY = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,179}$/;
const JOURNAL_QUERY_MAX_TIME_MS = 10_000;
const DEFAULT_VERIFIER_TIMEOUT_MS = 10_000;
const MAX_VERIFIER_TIMEOUT_MS = 30_000;

function throwIfAborted(signal) {
  if (signal?.aborted) throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
}

async function runVerifierWithDeadline(verifier, context, timeoutMs, callerSignal) {
  const controller = new AbortController();
  const timeoutError = new Error("FMP_JOURNAL_VERIFIER_TIMEOUT");
  let timedOut = false;
  let timer;
  let removeCallerAbort = () => {};
  if (callerSignal?.aborted) throw callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  const operation = Promise.resolve().then(() => verifier({ ...context, signal: controller.signal }));
  const deadline = new Promise((resolve, reject) => {
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort(timeoutError);
      reject(timeoutError);
    }, timeoutMs);
  });
  const callerAbort = new Promise((resolve, reject) => {
    if (!callerSignal) return;
    const onAbort = () => {
      const reason = callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
      controller.abort(reason);
      reject(reason);
    };
    callerSignal.addEventListener("abort", onAbort, { once: true });
    removeCallerAbort = () => callerSignal.removeEventListener("abort", onAbort);
    if (callerSignal.aborted) onAbort();
  });
  try {
    return await Promise.race([operation, deadline, callerAbort]);
  } catch (error) {
    if (timedOut) throw timeoutError;
    throw error;
  } finally {
    clearTimeout(timer);
    removeCallerAbort();
  }
}

function findJournalWithinTransaction(model, filter, session) {
  const query = model.findOne(filter);
  if (!query || typeof query.maxTimeMS !== "function" || typeof query.session !== "function") {
    throw new TypeError("FMP_JOURNAL_QUERY_ADAPTER_INVALID");
  }
  return query.maxTimeMS(JOURNAL_QUERY_MAX_TIME_MS).session(session);
}

function snapshot(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key)) ||
        required.some(key => !keys.includes(key))) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      Object.defineProperty(output, key, { value: descriptor.value, enumerable: true });
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}

function canonicalTimestamp(value) {
  if (typeof value !== "string") throw new TypeError("FMP_JOURNAL_EFFECTIVE_AT_INVALID");
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== value) {
    throw new TypeError("FMP_JOURNAL_EFFECTIVE_AT_INVALID");
  }
  return value;
}

function canonicalLineSet(lines) {
  return lines.map(line => JSON.stringify([
    line.accountCode, line.fundClass, line.side, line.amountMinor,
  ])).sort();
}

function canonicalPayloadHash(value) {
  const canonical = {
    journalId: value.journalId,
    effectiveAt: value.effectiveAt,
    currency: value.currency,
    lines: [...value.lines].sort((a, b) => {
      const left = JSON.stringify([a.accountCode, a.fundClass, a.side, a.amountMinor]);
      const right = JSON.stringify([b.accountCode, b.fundClass, b.side, b.amountMinor]);
      return left < right ? -1 : left > right ? 1 : 0;
    }),
    sourceType: value.sourceType,
    sourceId: value.sourceId,
    reversalOfJournalId: value.reversalOfJournalId ?? null,
    reasonCode: value.reasonCode ?? null,
    ledgerMode: "shadow",
  };
  return createHash("sha256").update(JSON.stringify(canonical), "utf8").digest("hex");
}

/**
 * Append one immutable, tenant-scoped shadow journal and its audit event in
 * one MongoDB transaction. This is not a live-money posting service.
 *
 * Tenant scope and actor identity must be derived by the authenticated caller.
 * The injected connection must point to a MongoDB replica set/sharded cluster
 * supporting transactions. Unique indexes are the final concurrency guard.
 */
export async function appendShadowFinanceJournal(input, dependencies) {
  const args = snapshot(input, INPUT_KEYS, [
    "tenantScope", "actorId", "journalId", "idempotencyKey", "effectiveAt",
    "currency", "lines", "sourceType", "sourceId",
  ], "FMP_JOURNAL_APPEND_INPUT_INVALID");
  const deps = snapshot(dependencies, DEPENDENCY_KEYS,
    DEPENDENCY_KEYS.filter(key => key !== "verifierTimeoutMs"),
    "FMP_JOURNAL_APPEND_DEPENDENCIES_INVALID");

  if (typeof args.actorId !== "string" || !/^[a-fA-F0-9]{24}$/.test(args.actorId) ||
      typeof args.journalId !== "string" || !IDENTIFIER.test(args.journalId) ||
      typeof args.idempotencyKey !== "string" || !IDEMPOTENCY.test(args.idempotencyKey) ||
      typeof args.sourceType !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,79}$/.test(args.sourceType) ||
      typeof args.sourceId !== "string" || !IDENTIFIER.test(args.sourceId) ||
      typeof deps.FinanceJournal?.findOne !== "function" ||
      typeof deps.FinanceJournal?.prototype?.save !== "function" ||
      typeof deps.authorizeJournalPosting !== "function" ||
      typeof deps.assertPeriodOpen !== "function" ||
      (args.signal !== undefined && !(args.signal instanceof AbortSignal)) ||
      (deps.verifierTimeoutMs !== undefined &&
        (!Number.isSafeInteger(deps.verifierTimeoutMs) || deps.verifierTimeoutMs < 1 ||
          deps.verifierTimeoutMs > MAX_VERIFIER_TIMEOUT_MS))) {
    throw new TypeError("FMP_JOURNAL_APPEND_ARGUMENTS_INVALID");
  }
  throwIfAborted(args.signal);
  const verifierTimeoutMs = deps.verifierTimeoutMs ?? DEFAULT_VERIFIER_TIMEOUT_MS;

  const effectiveAt = canonicalTimestamp(args.effectiveAt);
  const journal = assertBalancedJournal({
    journalId: args.journalId,
    currency: args.currency,
    lines: args.lines,
  });

  const hasReversal = args.reversalOfJournalId !== undefined;
  if (hasReversal && (
    typeof args.reversalOfJournalId !== "string" ||
    !IDENTIFIER.test(args.reversalOfJournalId) ||
    args.reversalOfJournalId === args.journalId ||
    typeof args.reasonCode !== "string" ||
    !IDENTIFIER.test(args.reasonCode)
  )) {
    throw new TypeError("FMP_JOURNAL_REVERSAL_REFERENCE_INVALID");
  }
  if (!hasReversal && args.reasonCode !== undefined) {
    throw new TypeError("FMP_JOURNAL_REVERSAL_REFERENCE_INVALID");
  }

  const payload = {
    journalId: journal.journalId,
    effectiveAt,
    currency: journal.currency,
    lines: journal.lines,
    sourceType: args.sourceType,
    sourceId: args.sourceId,
    ...(hasReversal ? {
      reversalOfJournalId: args.reversalOfJournalId,
      reasonCode: args.reasonCode,
    } : {}),
  };
  const payloadHash = canonicalPayloadHash(payload);

  return commitTenantMutation({
    tenantScope: args.tenantScope,
    actorType: "user",
    actorId: args.actorId,
    action: "finance.shadow_journal.append",
    targetType: "FinanceJournal",
    targetId: args.journalId,
    metadata: {
      idempotencyKey: args.idempotencyKey,
      payloadHash,
      ledgerMode: "shadow",
      sourceType: args.sourceType,
      sourceId: args.sourceId,
      outcome: "appended_or_replayed",
    },
    notifications: [],
    signal: args.signal,
    mutate: async ({ session, tenantId, actorId, signal }) => {
      throwIfAborted(signal);
      const authorized = await runVerifierWithDeadline(deps.authorizeJournalPosting, {
        session, tenantId, actorId, sourceType: args.sourceType, sourceId: args.sourceId,
      }, verifierTimeoutMs, signal);
      throwIfAborted(signal);
      if (authorized !== true) throw new Error("FMP_JOURNAL_NOT_AUTHORIZED");
      const periodOpen = await runVerifierWithDeadline(deps.assertPeriodOpen, {
        session, tenantId, currency: journal.currency, effectiveAt: new Date(effectiveAt),
      }, verifierTimeoutMs, signal);
      throwIfAborted(signal);
      if (periodOpen !== true) throw new Error("FMP_ACCOUNTING_PERIOD_CLOSED");

      throwIfAborted(signal);
      const existing = await findJournalWithinTransaction(deps.FinanceJournal, {
        tenantId,
        idempotencyKey: args.idempotencyKey,
      }, session);
      throwIfAborted(signal);

      if (existing) {
        if (existing.payloadHash !== payloadHash) {
          throw new Error("FMP_JOURNAL_IDEMPOTENCY_CONFLICT");
        }
        return Object.freeze({
          journalId: String(existing.journalId),
          payloadHash,
          ledgerMode: "shadow",
          created: false,
          idempotentReplay: true,
        });
      }

      if (hasReversal) {
        const priorReversal = await findJournalWithinTransaction(deps.FinanceJournal, {
          tenantId,
          reversalOfJournalId: args.reversalOfJournalId,
        }, session);
        throwIfAborted(signal);
        if (priorReversal) throw new Error("FMP_JOURNAL_ALREADY_REVERSED");

        const originalDocument = await findJournalWithinTransaction(deps.FinanceJournal, {
          tenantId,
          journalId: args.reversalOfJournalId,
        }, session);
        throwIfAborted(signal);
        if (!originalDocument) throw new Error("FMP_JOURNAL_REVERSAL_ORIGINAL_NOT_FOUND");
        const original = assertBalancedJournal({
          journalId: originalDocument.journalId,
          currency: originalDocument.currency,
          lines: (originalDocument.lines ?? []).map(line => ({
            accountCode: line.accountCode,
            fundClass: line.fundClass,
            side: line.side,
            amountMinor: line.amountMinor,
          })),
        });
        const expectedReversalLines = original.lines.map(line => ({
          accountCode: line.accountCode,
          fundClass: line.fundClass,
          side: line.side === "debit" ? "credit" : "debit",
          amountMinor: line.amountMinor,
        }));
        if (original.currency !== journal.currency ||
            JSON.stringify(canonicalLineSet(expectedReversalLines)) !==
              JSON.stringify(canonicalLineSet(journal.lines))) {
          throw new Error("FMP_JOURNAL_REVERSAL_CONTENT_MISMATCH");
        }
      }

      throwIfAborted(signal);
      const document = new deps.FinanceJournal({
        tenantId,
        journalId: journal.journalId,
        idempotencyKey: args.idempotencyKey,
        payloadHash,
        ledgerMode: "shadow",
        effectiveAt: new Date(effectiveAt),
        currency: journal.currency,
        lines: journal.lines.map(line => ({ ...line })),
        sourceType: args.sourceType,
        sourceId: args.sourceId,
        createdBy: args.actorId,
        ...(hasReversal ? {
          reversalOfJournalId: args.reversalOfJournalId,
          reasonCode: args.reasonCode,
        } : {}),
      });
      await document.save({ session });
      throwIfAborted(signal);
      return Object.freeze({
        journalId: journal.journalId,
        payloadHash,
        ledgerMode: "shadow",
        created: true,
        idempotentReplay: false,
      });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
