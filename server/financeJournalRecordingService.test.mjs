import test from "node:test";
import assert from "node:assert/strict";
import { recordShadowFinanceJournal } from "./financeJournalRecordingService.mjs";

const tenantScope = { tenantId: "0123456789abcdef01234567", tenantSlug: "tenant-a" };
const actorId = "abcdef0123456789abcdef01";
const input = (overrides = {}) => ({
  tenantScope, actorId, journalId: "journal-501", idempotencyKey: "source:invoice:501",
  currency: "UGX", effectiveAt: "2026-12-29T18:00:00.000Z",
  sourceType: "partner_invoice", sourceId: "invoice-501",
  lines: [
    { accountCode: "receivable", fundClass: "partner-a", side: "debit", amountMinor: 10000 },
    { accountCode: "partner-revenue", fundClass: "partner-a", side: "credit", amountMinor: 10000 },
  ],
  ...overrides,
});
function harness({ existing = null, authorized = true, periodOpen = true, commitFailure = false } = {}) {
  const events = [];
  let stored = existing;
  const session = {
    async withTransaction(callback) {
      const before = stored;
      events.push("transaction:start");
      try { const result = await callback(); if (commitFailure) throw new Error("transaction commit failed"); events.push("transaction:commit"); return result; }
      catch (error) { stored = before; events.push("transaction:abort"); throw error; }
    },
    async endSession() { events.push("session:end"); },
  };
  const deps = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant(scope, callback) { assert.equal(scope.tenantId, tenantScope.tenantId); return callback(); },
    AuditLog: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].action, "finance.journal.shadow_recorded");
      assert.equal(rows[0].metadata.ledgerMode, "shadow");
      events.push("audit");
    } },
    NotificationOutbox: { async create() { throw new Error("no notification expected"); } },
    FinanceJournal: {
      findOne(filter) {
        assert.equal(filter.tenantId, tenantScope.tenantId);
        assert.equal(filter.idempotencyKey, "source:invoice:501");
        const query = {
          select(projection) {
            assert.deepEqual(projection, { tenantId: 1, idempotencyKey: 1, payloadHash: 1, journalId: 1 });
            return this;
          },
          maxTimeMS(ms) { assert.equal(ms, 10_000); return this; },
          session(value) { assert.equal(value, session); return this; },
          async lean() { return stored; },
        };
        return query;
      },
      async create(rows, options) {
        assert.equal(options.session, session);
        assert.equal(rows[0].ledgerMode, "shadow");
        assert.equal(rows[0].tenantId, tenantScope.tenantId);
        assert.equal(rows[0].payloadHash.length, 64);
        events.push("journal:create");
        stored = { journalId: rows[0].journalId, payloadHash: rows[0].payloadHash };
        return [stored];
      },
    },
    authorizeJournalPosting: async ({ tenantId, actorId: actor }) => {
      assert.equal(tenantId, tenantScope.tenantId);
      assert.equal(actor, actorId);
      events.push("authorize");
      return authorized;
    },
    assertPeriodOpen: async ({ tenantId, currency }) => {
      assert.equal(tenantId, tenantScope.tenantId);
      assert.equal(currency, "UGX");
      events.push("period");
      return periodOpen;
    },
  };
  return { deps, events, session, get stored() { return stored; } };
}

test("records balanced journal evidence as shadow-only with transactional audit", async () => {
  const { deps, events, session } = harness();
  const result = await recordShadowFinanceJournal(input(), deps);
  assert.equal(result.persisted, true);
  assert.equal(result.livePosting, false);
  assert.equal(result.payoutInstructionCreated, false);
  assert.equal(result.ledgerMode, "shadow");
  assert.ok(events.includes("journal:create"));
  assert.ok(events.includes("audit"));
  assert.deepEqual(events.slice(-3), ["audit", "transaction:commit", "session:end"]);
});


test("does not return journal success when the tenant transaction fails at commit", async () => {
  const { deps, events } = harness({ commitFailure: true });
  await assert.rejects(() => recordShadowFinanceJournal(input(), deps), /transaction commit failed/);
  assert.ok(events.includes("journal:create"));
  assert.ok(events.includes("audit"));
  assert.ok(!events.includes("transaction:commit"));
  assert.ok(events.includes("transaction:abort"));
  assert.equal(events.at(-1), "session:end");
});

test("same idempotency key and payload returns the existing journal without a second insert", async () => {
  const { deps, events } = harness();
  const first = await recordShadowFinanceJournal(input(), deps);
  const second = await recordShadowFinanceJournal(input(), deps);
  assert.equal(first.duplicate, false);
  assert.equal(second.duplicate, true);
  assert.equal(events.filter((event) => event === "journal:create").length, 1);
});

test("rejects closed periods and unauthorized actors before journal insertion", async () => {
  const closed = harness({ periodOpen: false });
  await assert.rejects(() => recordShadowFinanceJournal(input(), closed.deps), /PERIOD_CLOSED/);
  assert.ok(!closed.events.includes("journal:create"));
  const denied = harness({ authorized: false });
  await assert.rejects(() => recordShadowFinanceJournal(input(), denied.deps), /NOT_AUTHORIZED/);
  assert.ok(!denied.events.includes("journal:create"));
});

test("idempotency conflict aborts rather than overwriting an existing journal", async () => {
  const existing = { journalId: "journal-other", payloadHash: "f".repeat(64) };
  const { deps, events } = harness({ existing });
  await assert.rejects(() => recordShadowFinanceJournal(input(), deps), /IDEMPOTENCY_CONFLICT/);
  assert.ok(events.includes("transaction:abort"));
  assert.ok(!events.includes("journal:create"));
});

test("rejects unbalanced journals before opening a transaction", async () => {
  const { deps, events } = harness();
  await assert.rejects(() => recordShadowFinanceJournal(input({
    lines: [
      { accountCode: "cash", fundClass: "restricted", side: "debit", amountMinor: 100 },
      { accountCode: "income", fundClass: "restricted", side: "credit", amountMinor: 99 },
    ],
  }), deps), /FUND_IMBALANCE/);
  assert.deepEqual(events, []);
});

test("rejects non-canonical dates and malformed source identifiers", async () => {
  const { deps, events } = harness();
  await assert.rejects(() => recordShadowFinanceJournal(input({ effectiveAt: "2026-12-29" }), deps), /EFFECTIVE_AT_INVALID/);
  await assert.rejects(() => recordShadowFinanceJournal(input({ sourceId: "../bad" }), deps), /ARGUMENTS_INVALID/);
  assert.deepEqual(events, []);
});


test("rejects a pre-aborted shadow journal request before session acquisition", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected before journal recording");
  controller.abort(abortError);
  await assert.rejects(
    () => recordShadowFinanceJournal(input({ signal: controller.signal }), h.deps),
    error => error === abortError,
  );
  assert.deepEqual(h.events, []);
});

test("rejects malformed caller signals before session acquisition", async () => {
  const h = harness();
  await assert.rejects(
    () => recordShadowFinanceJournal(input({ signal: { aborted: false } }), h.deps),
    /FMP_JOURNAL_RECORD_ARGUMENTS_INVALID/,
  );
  assert.deepEqual(h.events, []);
});

test("caller cancellation during journal authorization aborts before period or lookup work", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected during journal authorization");
  let markStarted;
  const started = new Promise(resolve => { markStarted = resolve; });
  h.deps.authorizeJournalPosting = ({ signal }) => {
    markStarted();
    return new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
  };
  const pending = recordShadowFinanceJournal(input({ signal: controller.signal }), h.deps);
  await started;
  controller.abort(abortError);
  await assert.rejects(pending, error => error === abortError);
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("period"));
  assert.ok(!h.events.includes("journal:create"));
  assert.equal(h.stored, null);
  assert.equal(h.events.at(-1), "session:end");
});

test("caller cancellation after period verification stops before idempotency lookup", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected after period check");
  h.deps.assertPeriodOpen = async () => {
    controller.abort(abortError);
    return true;
  };
  await assert.rejects(
    () => recordShadowFinanceJournal(input({ signal: controller.signal }), h.deps),
    error => error === abortError,
  );
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("journal:create"));
  assert.equal(h.stored, null);
  assert.equal(h.events.at(-1), "session:end");
});

test("caller cancellation after idempotency lookup stops before shadow journal creation", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected after idempotency lookup");
  h.deps.FinanceJournal.findOne = () => ({
    select() { return this; },
    maxTimeMS(ms) { assert.equal(ms, 10_000); return this; },
    session() { return this; },
    async lean() { controller.abort(abortError); return null; },
  });
  await assert.rejects(
    () => recordShadowFinanceJournal(input({ signal: controller.signal }), h.deps),
    error => error === abortError,
  );
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("journal:create"));
  assert.equal(h.stored, null);
  assert.equal(h.events.at(-1), "session:end");
});

test("caller cancellation during shadow journal creation rolls back and skips audit", async () => {
  const h = harness();
  const controller = new AbortController();
  const abortError = new Error("caller disconnected during shadow journal create");
  const original = h.deps.FinanceJournal.create;
  h.deps.FinanceJournal.create = async (...args) => {
    const created = await original(...args);
    controller.abort(abortError);
    return created;
  };
  await assert.rejects(
    () => recordShadowFinanceJournal(input({ signal: controller.signal }), h.deps),
    error => error === abortError,
  );
  assert.ok(h.events.includes("journal:create"));
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("audit"));
  assert.equal(h.stored, null);
  assert.equal(h.events.at(-1), "session:end");
});

test("bounds authorization and accounting-period verifiers and aborts their signals on timeout", async () => {
  for (const dependency of ["authorizeJournalPosting", "assertPeriodOpen"]) {
    const h = harness();
    h.deps.verifierTimeoutMs = 5;
    let verifierSignal;
    h.deps[dependency] = async context => {
      verifierSignal = context.signal;
      return new Promise((resolve, reject) => {
        verifierSignal.addEventListener("abort", () => reject(verifierSignal.reason), { once: true });
      });
    };
    await assert.rejects(
      () => recordShadowFinanceJournal(input(), h.deps),
      /FMP_JOURNAL_VERIFIER_TIMEOUT/,
      dependency,
    );
    assert.equal(verifierSignal.aborted, true, dependency);
    assert.ok(h.events.includes("transaction:abort"), dependency);
    assert.ok(!h.events.includes("journal:create"), dependency);
    assert.equal(h.stored, null, dependency);
    assert.equal(h.events.at(-1), "session:end", dependency);
  }
});

test("rejects invalid journal verifier deadlines before opening a session", async () => {
  for (const verifierTimeoutMs of [0, -1, 30_001, 1.5, "1000"]) {
    const h = harness();
    h.deps.verifierTimeoutMs = verifierTimeoutMs;
    await assert.rejects(
      () => recordShadowFinanceJournal(input(), h.deps),
      /FMP_JOURNAL_RECORD_ARGUMENTS_INVALID/,
    );
    assert.deepEqual(h.events, []);
  }
});

test("fails closed when the idempotency query cannot provide a bounded projected lean read", async () => {
  const { deps } = harness();
  deps.FinanceJournal.findOne = (filter) => ({
    select(projection) {
      assert.equal(filter.tenantId, tenantScope.tenantId);
      assert.deepEqual(projection, { tenantId: 1, idempotencyKey: 1, payloadHash: 1, journalId: 1 });
      return this;
    },
    maxTimeMS() { return this; },
    session() { return this; },
  });
  await assert.rejects(() => recordShadowFinanceJournal(input(), deps), /FMP_JOURNAL_IDEMPOTENCY_QUERY_INVALID/);
});
