import test from "node:test";
import assert from "node:assert/strict";
import { appendShadowFinanceJournal } from "./financeJournalAppendService.mjs";

const TENANT_ID = "aaaaaaaaaaaaaaaaaaaaaaaa";
const ACTOR_ID = "bbbbbbbbbbbbbbbbbbbbbbbb";
const input = (overrides = {}) => ({
  tenantScope: { tenantId: TENANT_ID, tenantSlug: "ammb-test" },
  actorId: ACTOR_ID,
  journalId: "journal-shadow-001",
  idempotencyKey: "finance-import-001",
  effectiveAt: "2026-12-29T12:00:00.000Z",
  currency: "EUR",
  lines: [
    { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 1200 },
    { accountCode: "revenue", fundClass: "unrestricted", side: "credit", amountMinor: 1200 },
  ],
  sourceType: "test-import",
  sourceId: "import-001",
  ...overrides,
});

function harness(seed = [], { commitFailure = false } = {}) {
  const journals = [...seed];
  const audits = [];
  const notifications = [];
  const sessionEvents = [];
  const queryBounds = [];
  class FinanceJournal {
    constructor(value) { Object.assign(this, value); }
    async save({ session }) {
      assert.equal(session.active, true);
      journals.push({ ...this, lines: this.lines.map(line => ({ ...line })) });
      return this;
    }
    static findOne(filter) {
      return {
        session: async () => null,
        maxTimeMS(value) {
          queryBounds.push(value);
          return {
            session: async session => {
              assert.equal(session.active, true);
              return journals.find(item =>
                item.tenantId === filter.tenantId &&
                (filter.idempotencyKey !== undefined
                  ? item.idempotencyKey === filter.idempotencyKey
                  : filter.reversalOfJournalId !== undefined
                    ? item.reversalOfJournalId === filter.reversalOfJournalId
                    : item.journalId === filter.journalId)
              ) ?? null;
            },
          };
        },
      };
    }
  }
  const connection = {
    async startSession() {
      const session = {
        active: true,
        async withTransaction(callback) {
          sessionEvents.push("begin");
          const journalCount = journals.length;
          const auditCount = audits.length;
          const notificationCount = notifications.length;
          try {
            const result = await callback();
            if (commitFailure) throw new Error("transaction commit failed");
            sessionEvents.push("commit");
            return result;
          } catch (error) {
            journals.length = journalCount;
            audits.length = auditCount;
            notifications.length = notificationCount;
            sessionEvents.push("abort");
            throw error;
          }
        },
        async endSession() {
          session.active = false;
          sessionEvents.push("end");
        },
      };
      return session;
    },
  };
  const dependencies = {
    connection,
    runWithTenant: async (scope, callback) => {
      assert.equal(scope.tenantId, TENANT_ID);
      return callback();
    },
    AuditLog: {
      async create(records, { session }) {
        assert.equal(session.active, true);
        audits.push(...records);
      },
    },
    NotificationOutbox: {
      async create(records) {
        notifications.push(...records);
      },
    },
    FinanceJournal,
    authorizeJournalPosting: async ({ tenantId, actorId, sourceType, sourceId }) => {
      assert.equal(tenantId, TENANT_ID);
      assert.equal(actorId, ACTOR_ID);
      assert.equal(sourceType, "test-import");
      assert.equal(typeof sourceId, "string");
      assert.ok(sourceId.length > 0);
      return true;
    },
    assertPeriodOpen: async ({ tenantId, currency, effectiveAt }) => {
      assert.equal(tenantId, TENANT_ID);
      assert.equal(currency, "EUR");
      assert.equal(effectiveAt.toISOString(), "2026-12-29T12:00:00.000Z");
      return true;
    },
  };
  return { dependencies, journals, audits, notifications, sessionEvents, queryBounds };
}

test("rejects a pre-aborted append request before acquiring a session", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected before append");
  controller.abort(abortError);
  await assert.rejects(() => appendShadowFinanceJournal(input({ signal: controller.signal }), h.dependencies),
    error => error === abortError);
  assert.deepEqual(h.sessionEvents, []);
});

test("rejects malformed caller signals and invalid verifier deadlines before acquiring a session", async () => {
  const h = harness();
  await assert.rejects(() => appendShadowFinanceJournal(input({ signal: { aborted: false } }), h.dependencies),
    /FMP_JOURNAL_APPEND_ARGUMENTS_INVALID/);
  for (const verifierTimeoutMs of [0, -1, 30_001, 1.5, "1000"]) {
    const candidate = harness();
    candidate.dependencies.verifierTimeoutMs = verifierTimeoutMs;
    await assert.rejects(() => appendShadowFinanceJournal(input(), candidate.dependencies),
      /FMP_JOURNAL_APPEND_ARGUMENTS_INVALID/);
    assert.deepEqual(candidate.sessionEvents, []);
  }
  assert.deepEqual(h.sessionEvents, []);
});

test("caller cancellation during authorization aborts before period or journal lookup", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected during journal authorization");
  let started;
  const waiting = new Promise(resolve => { started = resolve; });
  h.dependencies.authorizeJournalPosting = ({ signal }) => {
    started();
    return new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
  };
  const pending = appendShadowFinanceJournal(input({ signal: controller.signal }), h.dependencies);
  await waiting;
  controller.abort(abortError);
  await assert.rejects(pending, error => error === abortError);
  assert.deepEqual(h.queryBounds, []);
  assert.equal(h.journals.length, 0);
  assert.equal(h.audits.length, 0);
  assert.deepEqual(h.sessionEvents, ["begin", "abort", "end"]);
});

test("verifier deadline aborts its cooperative signal and rolls back before journal lookup", async () => {
  const h = harness();
  h.dependencies.verifierTimeoutMs = 5;
  let verifierSignal;
  h.dependencies.authorizeJournalPosting = ({ signal }) => {
    verifierSignal = signal;
    return new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
  };
  await assert.rejects(() => appendShadowFinanceJournal(input(), h.dependencies),
    /FMP_JOURNAL_VERIFIER_TIMEOUT/);
  assert.equal(verifierSignal.aborted, true);
  assert.deepEqual(h.queryBounds, []);
  assert.equal(h.journals.length, 0);
  assert.equal(h.audits.length, 0);
  assert.deepEqual(h.sessionEvents, ["begin", "abort", "end"]);
});

test("appends a balanced immutable shadow journal and audit event transactionally", async () => {
  const h = harness();
  const result = await appendShadowFinanceJournal(input(), h.dependencies);
  assert.deepEqual(h.queryBounds, [10_000]);
  assert.equal(result.created, true);
  assert.equal(result.idempotentReplay, false);
  assert.equal(result.ledgerMode, "shadow");
  assert.equal(h.journals.length, 1);
  assert.equal(h.journals[0].tenantId, TENANT_ID);
  assert.equal(h.journals[0].createdBy, ACTOR_ID);
  assert.equal(h.journals[0].ledgerMode, "shadow");
  assert.equal(h.journals[0].lines.reduce((sum, line) =>
    sum + (line.side === "debit" ? line.amountMinor : -line.amountMinor), 0), 0);
  assert.equal(h.audits.length, 1);
  assert.equal(h.audits[0].action, "finance.shadow_journal.append");
  assert.equal(h.audits[0].metadata.payloadHash, result.payloadHash);
  assert.deepEqual(h.sessionEvents, ["begin", "commit", "end"]);
  assert.equal(h.notifications.length, 0);
});

test("replays the same tenant idempotency key without creating a second journal", async () => {
  const h = harness();
  const first = await appendShadowFinanceJournal(input(), h.dependencies);
  const second = await appendShadowFinanceJournal(input(), h.dependencies);
  assert.equal(first.created, true);
  assert.equal(second.created, false);
  assert.equal(second.idempotentReplay, true);
  assert.equal(second.payloadHash, first.payloadHash);
  assert.equal(h.journals.length, 1);
  assert.equal(h.audits.length, 2);
  assert.deepEqual(h.queryBounds, [10_000, 10_000]);
});

test("rejects idempotency-key reuse with a different canonical payload", async () => {
  const h = harness();
  await appendShadowFinanceJournal(input(), h.dependencies);
  await assert.rejects(
    appendShadowFinanceJournal(input({ sourceId: "different-import" }), h.dependencies),
    /FMP_JOURNAL_IDEMPOTENCY_CONFLICT/
  );
  assert.equal(h.journals.length, 1);
  assert.equal(h.audits.length, 1);
  assert.deepEqual(h.sessionEvents.slice(-2), ["abort", "end"]);
});

test("scopes idempotency lookup to the tenant and canonicalizes line order", async () => {
  const h = harness();
  const original = input({
    lines: [
      { accountCode: "cash-a", fundClass: "unrestricted", side: "debit", amountMinor: 100 },
      { accountCode: "revenue-a", fundClass: "unrestricted", side: "credit", amountMinor: 100 },
      { accountCode: "cash-b", fundClass: "restricted", side: "debit", amountMinor: 50 },
      { accountCode: "grant-b", fundClass: "restricted", side: "credit", amountMinor: 50 },
    ],
  });
  const reversed = { ...original, lines: [...original.lines].reverse() };
  const first = await appendShadowFinanceJournal(original, h.dependencies);
  const second = await appendShadowFinanceJournal(reversed, h.dependencies);
  assert.equal(first.payloadHash, second.payloadHash);
  assert.equal(second.idempotentReplay, true);
  assert.equal(h.journals.length, 1);
});

test("bounds all reversal lookups with the exact server-side deadline", async () => {
  const original = {
    tenantId: TENANT_ID,
    journalId: "journal-bounded-original",
    currency: "EUR",
    lines: [
      { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 1200 },
      { accountCode: "revenue", fundClass: "unrestricted", side: "credit", amountMinor: 1200 },
    ],
  };
  const h = harness([original]);
  await appendShadowFinanceJournal(input({
    journalId: "journal-bounded-reversal",
    idempotencyKey: "finance-bounded-reversal",
    reversalOfJournalId: original.journalId,
    reasonCode: "duplicate-import",
    lines: [
      { accountCode: "cash", fundClass: "unrestricted", side: "credit", amountMinor: 1200 },
      { accountCode: "revenue", fundClass: "unrestricted", side: "debit", amountMinor: 1200 },
    ],
  }), h.dependencies);
  assert.deepEqual(h.queryBounds, [10_000, 10_000, 10_000]);
});

test("fails closed when a journal query adapter cannot enforce maxTimeMS", async () => {
  const h = harness();
  h.dependencies.FinanceJournal.findOne = () => ({ session: async () => null });
  await assert.rejects(() => appendShadowFinanceJournal(input(), h.dependencies),
    /FMP_JOURNAL_QUERY_ADAPTER_INVALID/);
  assert.equal(h.journals.length, 0);
  assert.equal(h.audits.length, 0);
  assert.deepEqual(h.sessionEvents.slice(-2), ["abort", "end"]);
});

test("supports explicit reversal references and rejects malformed reversal metadata", async () => {
  const original = {
    tenantId: TENANT_ID,
    journalId: "journal-original-001",
    currency: "EUR",
    lines: [
      { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 1200 },
      { accountCode: "revenue", fundClass: "unrestricted", side: "credit", amountMinor: 1200 },
    ],
  };
  const h = harness([original]);
  const result = await appendShadowFinanceJournal(input({
    journalId: "journal-shadow-reversal-001",
    idempotencyKey: "finance-reversal-001",
    reversalOfJournalId: "journal-original-001",
    reasonCode: "duplicate-import",
    lines: [
      { accountCode: "cash", fundClass: "unrestricted", side: "credit", amountMinor: 1200 },
      { accountCode: "revenue", fundClass: "unrestricted", side: "debit", amountMinor: 1200 },
    ],
  }), h.dependencies);
  assert.equal(result.created, true);
  assert.equal(h.journals[1].reversalOfJournalId, "journal-original-001");
  await assert.rejects(
    appendShadowFinanceJournal(input({
      journalId: "journal-shadow-reversal-002",
      idempotencyKey: "finance-reversal-002",
      reversalOfJournalId: "journal-original-002",
      reasonCode: "duplicate-import",
      lines: [
        { accountCode: "cash", fundClass: "unrestricted", side: "credit", amountMinor: 1200 },
        { accountCode: "revenue", fundClass: "unrestricted", side: "debit", amountMinor: 1200 },
      ],
    }), harness().dependencies),
    /REVERSAL_ORIGINAL_NOT_FOUND/
  );
  await assert.rejects(
    appendShadowFinanceJournal(input({
      journalId: "journal-shadow-reversal-003",
      idempotencyKey: "finance-reversal-003",
      reversalOfJournalId: "journal-original-001",
      reasonCode: "duplicate-import",
    }), harness([original]).dependencies),
    /REVERSAL_CONTENT_MISMATCH/
  );
});

test("rejects a second reversal of the same original journal under a different idempotency key", async () => {
  const original = {
    tenantId: TENANT_ID,
    journalId: "journal-original-single-reversal",
    currency: "EUR",
    lines: [
      { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 1200 },
      { accountCode: "revenue", fundClass: "unrestricted", side: "credit", amountMinor: 1200 },
    ],
  };
  const priorReversal = {
    tenantId: TENANT_ID,
    journalId: "journal-prior-reversal",
    reversalOfJournalId: original.journalId,
    currency: "EUR",
    lines: [
      { accountCode: "cash", fundClass: "unrestricted", side: "credit", amountMinor: 1200 },
      { accountCode: "revenue", fundClass: "unrestricted", side: "debit", amountMinor: 1200 },
    ],
  };
  const h = harness([original, priorReversal]);
  await assert.rejects(appendShadowFinanceJournal(input({
    journalId: "journal-second-reversal",
    idempotencyKey: "finance-second-reversal",
    reversalOfJournalId: original.journalId,
    reasonCode: "duplicate-request",
    lines: [
      { accountCode: "cash", fundClass: "unrestricted", side: "credit", amountMinor: 1200 },
      { accountCode: "revenue", fundClass: "unrestricted", side: "debit", amountMinor: 1200 },
    ],
  }), h.dependencies), /FMP_JOURNAL_ALREADY_REVERSED/);
  assert.equal(h.journals.length, 2);
  assert.equal(h.audits.length, 0);
});

test("rejects malformed timestamps, actor identity, unbalanced lines and unknown fields", async () => {
  const h = harness();
  await assert.rejects(appendShadowFinanceJournal(input({
    effectiveAt: "2026-02-30T00:00:00.000Z",
  }), h.dependencies), /EFFECTIVE_AT_INVALID/);
  await assert.rejects(appendShadowFinanceJournal(input({
    actorId: "not-an-object-id",
  }), h.dependencies), /ARGUMENTS_INVALID/);
  await assert.rejects(appendShadowFinanceJournal(input({
    lines: [
      { accountCode: "cash", fundClass: "unrestricted", side: "debit", amountMinor: 1200 },
      { accountCode: "revenue", fundClass: "unrestricted", side: "credit", amountMinor: 1199 },
    ],
  }), h.dependencies), /FUND_IMBALANCE/);
  await assert.rejects(appendShadowFinanceJournal(input({ clientTenantId: TENANT_ID }), h.dependencies),
    /INPUT_INVALID/);
  assert.equal(h.journals.length, 0);
  assert.equal(h.audits.length, 0);
});

test("does not trust caller mutation after journal snapshotting", async () => {
  const h = harness();
  const value = input();
  const promise = appendShadowFinanceJournal(value, h.dependencies);
  value.lines[0].amountMinor = 999999;
  const result = await promise;
  assert.equal(result.created, true);
  assert.equal(h.journals[0].lines[0].amountMinor, 1200);
});

test("requires source authorization and an open accounting period before insertion", async () => {
  const denied = harness();
  denied.dependencies.authorizeJournalPosting = async () => false;
  await assert.rejects(
    appendShadowFinanceJournal(input(), denied.dependencies),
    /FMP_JOURNAL_NOT_AUTHORIZED/
  );
  assert.equal(denied.journals.length, 0);
  assert.equal(denied.audits.length, 0);
  assert.deepEqual(denied.sessionEvents.slice(-2), ["abort", "end"]);

  const closed = harness();
  closed.dependencies.assertPeriodOpen = async () => false;
  await assert.rejects(
    appendShadowFinanceJournal(input(), closed.dependencies),
    /FMP_ACCOUNTING_PERIOD_CLOSED/
  );
  assert.equal(closed.journals.length, 0);
  assert.equal(closed.audits.length, 0);
  assert.deepEqual(closed.sessionEvents.slice(-2), ["abort", "end"]);
});

test("fails closed when journal authorization or period gates are not configured", async () => {
  const h = harness();
  const { authorizeJournalPosting, ...missingAuthorization } = h.dependencies;
  await assert.rejects(
    appendShadowFinanceJournal(input(), missingAuthorization),
    /DEPENDENCIES_INVALID/
  );
  const { assertPeriodOpen, ...missingPeriod } = h.dependencies;
  await assert.rejects(
    appendShadowFinanceJournal(input(), missingPeriod),
    /DEPENDENCIES_INVALID/
  );
  assert.equal(h.journals.length, 0);
});


test("does not report journal success or retain journal/audit/outbox writes when transaction commit fails", async () => {
  const h = harness([], { commitFailure: true });
  await assert.rejects(
    appendShadowFinanceJournal(input(), h.dependencies),
    /transaction commit failed/
  );
  assert.equal(h.journals.length, 0);
  assert.equal(h.audits.length, 0);
  assert.equal(h.notifications.length, 0);
  assert.deepEqual(h.sessionEvents, ["begin", "abort", "end"]);
});
