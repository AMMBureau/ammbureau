import { createHash } from "node:crypto";
import { assertBalancedJournal } from "./financeLedgerPolicy.mjs";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";

const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const IDEMPOTENCY = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,179}$/;
function snapshotRecord(value, allowed, code, optional = []) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some((key) => typeof key !== "string" || !allowed.includes(key)) ||
        allowed.some((key) => !optional.includes(key) && !keys.includes(key))) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      output[key] = descriptor.value;
    }
    return output;
  } catch { throw new TypeError(code); }
}
const DEFAULT_VERIFIER_TIMEOUT_MS = 10_000;
const MAX_VERIFIER_TIMEOUT_MS = 30_000;

function throwIfAborted(signal) {
  if (signal?.aborted) {
    throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  }
}

async function runVerifierWithDeadline(verifier, context, timeoutMs, callerSignal) {
  const controller = new AbortController();
  const timeoutError = new Error("FMP_JOURNAL_VERIFIER_TIMEOUT");
  let timedOut = false;
  let timer;
  let removeCallerAbort = () => {};
  if (callerSignal?.aborted) {
    throw callerSignal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  }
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

function canonicalDate(value) {
  if (typeof value !== "string") throw new TypeError("FMP_JOURNAL_EFFECTIVE_AT_INVALID");
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds) || new Date(milliseconds).toISOString() !== value) {
    throw new TypeError("FMP_JOURNAL_EFFECTIVE_AT_INVALID");
  }
  return new Date(milliseconds);
}

/**
 * Persist a balanced shadow-ledger journal with tenant-scoped idempotency,
 * period and actor authorization, and transactional audit. This service
 * deliberately cannot create a live posting or any payment/payout instruction.
 */
export async function recordShadowFinanceJournal(input, dependencies) {
  const args = snapshotRecord(input, [
    "tenantScope", "actorId", "journalId", "idempotencyKey", "currency",
    "lines", "sourceType", "sourceId", "effectiveAt", "signal",
  ], "FMP_JOURNAL_RECORD_INPUT_INVALID", ["signal"]);
  const deps = snapshotRecord(dependencies, [
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox",
    "FinanceJournal", "authorizeJournalPosting", "assertPeriodOpen", "verifierTimeoutMs",
  ], "FMP_JOURNAL_RECORD_DEPENDENCIES_INVALID", ["verifierTimeoutMs"]);
  if (typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      typeof args.journalId !== "string" || !IDENTIFIER.test(args.journalId) ||
      typeof args.idempotencyKey !== "string" || !IDEMPOTENCY.test(args.idempotencyKey) ||
      typeof args.sourceType !== "string" || !IDENTIFIER.test(args.sourceType) ||
      typeof args.sourceId !== "string" || !IDENTIFIER.test(args.sourceId) ||
      !deps.FinanceJournal || typeof deps.FinanceJournal.findOne !== "function" ||
      typeof deps.FinanceJournal.create !== "function" ||
      typeof deps.authorizeJournalPosting !== "function" ||
      typeof deps.assertPeriodOpen !== "function" ||
      (args.signal !== undefined && !(typeof AbortSignal !== "undefined" && args.signal instanceof AbortSignal)) ||
      (deps.verifierTimeoutMs !== undefined &&
        (!Number.isSafeInteger(deps.verifierTimeoutMs) || deps.verifierTimeoutMs < 1 ||
          deps.verifierTimeoutMs > MAX_VERIFIER_TIMEOUT_MS))) {
    throw new TypeError("FMP_JOURNAL_RECORD_ARGUMENTS_INVALID");
  }
  throwIfAborted(args.signal);
  const verifierTimeoutMs = deps.verifierTimeoutMs ?? DEFAULT_VERIFIER_TIMEOUT_MS;
  const effectiveAt = canonicalDate(args.effectiveAt);
  const journal = assertBalancedJournal({
    journalId: args.journalId, currency: args.currency, lines: args.lines,
  });
  const canonical = {
    journalId: journal.journalId,
    idempotencyKey: args.idempotencyKey,
    currency: journal.currency,
    lines: journal.lines,
    sourceType: args.sourceType,
    sourceId: args.sourceId,
    effectiveAt: effectiveAt.toISOString(),
    ledgerMode: "shadow",
  };
  const payloadHash = createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
  const fundClasses = [...new Set(journal.lines.map((line) => line.fundClass))].sort();

  return commitTenantMutation({
    tenantScope: args.tenantScope,
    actorId: args.actorId,
    action: "finance.journal.shadow_recorded",
    targetType: "FinanceJournal",
    targetId: journal.journalId,
    metadata: {
      idempotencyKey: args.idempotencyKey,
      payloadHash,
      currency: journal.currency,
      sourceType: args.sourceType,
      sourceId: args.sourceId,
      fundClasses,
      ledgerMode: "shadow",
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
        session, tenantId, currency: journal.currency, effectiveAt,
      }, verifierTimeoutMs, signal);
      throwIfAborted(signal);
      if (periodOpen !== true) throw new Error("FMP_ACCOUNTING_PERIOD_CLOSED");
      const existingQuery = deps.FinanceJournal.findOne({
        tenantId, idempotencyKey: args.idempotencyKey,
      });
      if (!existingQuery || typeof existingQuery.select !== "function" ||
          typeof existingQuery.maxTimeMS !== "function" ||
          typeof existingQuery.session !== "function" ||
          typeof existingQuery.lean !== "function") {
        throw new TypeError("FMP_JOURNAL_IDEMPOTENCY_QUERY_INVALID");
      }
      throwIfAborted(signal);
      const existing = await existingQuery
        .select({ tenantId: 1, idempotencyKey: 1, payloadHash: 1, journalId: 1 })
        .maxTimeMS(10_000)
        .session(session)
        .lean();
      throwIfAborted(signal);
      if (existing) {
        if (existing.payloadHash !== payloadHash || existing.journalId !== journal.journalId) {
          throw new Error("FMP_JOURNAL_IDEMPOTENCY_CONFLICT");
        }
        return Object.freeze({
          journalId: existing.journalId,
          duplicate: true,
          ledgerMode: "shadow",
          persisted: true,
          livePosting: false,
          payoutInstructionCreated: false,
        });
      }
      throwIfAborted(signal);
      const [created] = await deps.FinanceJournal.create([{
        ...canonical,
        payloadHash,
        createdBy: actorId,
        effectiveAt,
        tenantId,
      }], { session });
      throwIfAborted(signal);
      return Object.freeze({
        journalId: created.journalId,
        duplicate: false,
        ledgerMode: "shadow",
        persisted: true,
        livePosting: false,
        payoutInstructionCreated: false,
      });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
