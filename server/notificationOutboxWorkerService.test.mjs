import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { transitionNotificationOutboxEmail } from "./notificationOutboxWorkerService.mjs";

const tenantScope = { tenantId: "0123456789abcdef01234567", tenantSlug: "tenant-a" };
const recordId = "111111111111111111111111";
const workerId = "mailer-worker-1";
const now = "2026-12-29T18:00:00.000Z";
function harness({ authorized = true, version = 2, status = "pending", attempts = 0, saveFails = false, commitFailure = false } = {}) {
  const events = [];
  const session = {
    async withTransaction(callback) {
      events.push("transaction:start");
      try { const result = await callback(); if (commitFailure) throw new Error("transaction commit failed"); events.push("transaction:commit"); return result; }
      catch (error) { events.push("transaction:abort"); throw error; }
    },
    async endSession() { events.push("session:end"); },
  };
  const record = {
    _id: recordId, version, emailStatus: status, emailAttempts: attempts,
    emailLastAttemptAt: null, emailLeaseToken: null, emailLeaseExpiresAt: null,
    emailSentAt: null, emailNextAttemptAt: null, emailErrorCode: null,
    async save({ session: used }) {
      assert.equal(used, session);
      events.push("record:save");
      if (saveFails) throw new Error("outbox save failed");
      this.version += 1;
    },
  };
  const queryOptions = [];
  const deps = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant(scope, callback) { assert.equal(scope.tenantId, tenantScope.tenantId); return callback(); },
    AuditLog: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].targetType, "NotificationOutbox");
      assert.equal(rows[0].actorType, "application");
      events.push("audit");
    } },
    NotificationOutbox: {
      findOne(filter) {
        assert.deepEqual(filter, { _id: recordId, tenantId: tenantScope.tenantId });
        return {
          maxTimeMS(value) { queryOptions.push(value); return this; },
          session: async (used) => { assert.equal(used, session); events.push("record:load"); return record; },
        };
      },
      async create() { throw new Error("no outbox insert expected"); },
    },
    authorizeOutboxWorker: async ({ tenantId, workerId: id, command }) => {
      assert.equal(tenantId, tenantScope.tenantId);
      assert.equal(id, workerId);
      events.push("authorize:" + command);
      return authorized;
    },
  };
  return { deps, events, record, queryOptions };
}
const input = (command, overrides = {}) => ({
  tenantScope, workerId, recordId, expectedVersion: 2, command,
  leaseToken: "lease-current", now, ...overrides,
});

test("rejects a pre-aborted worker transition before opening a database session", async () => {
  const { deps, events } = harness();
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    () => transitionNotificationOutboxEmail(input("claim", { signal: controller.signal }), deps),
    error => error?.name === "AbortError",
  );
  assert.deepEqual(events, []);
});

test("caller cancellation aborts worker authorization and prevents outbox query or persistence", async () => {
  const state = harness();
  const controller = new AbortController();
  let authorizationSignal;
  state.deps.authorizeOutboxWorker = async ({ signal }) => new Promise((resolve, reject) => {
    authorizationSignal = signal;
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    controller.abort();
  });
  await assert.rejects(
    () => transitionNotificationOutboxEmail(input("claim", { signal: controller.signal }), state.deps),
    error => error?.name === "AbortError",
  );
  assert.equal(authorizationSignal, controller.signal);
  assert.equal(authorizationSignal.aborted, true);
  assert.ok(!state.events.includes("record:load"));
  assert.ok(!state.events.includes("record:save"));
  assert.ok(!state.events.includes("audit"));
  assert.ok(state.events.includes("transaction:abort"));
  assert.equal(state.events.at(-1), "session:end");
});

test("rejects malformed worker cancellation signals before opening a database session", async () => {
  const { deps, events } = harness();
  await assert.rejects(
    () => transitionNotificationOutboxEmail(input("claim", { signal: {} }), deps),
    /OUTBOX_SERVICE_ARGUMENTS_INVALID/,
  );
  assert.deepEqual(events, []);
});

test("claims pending email work with versioned save and transactional audit", async () => {
  const { deps, events, record, queryOptions } = harness();
  const result = await transitionNotificationOutboxEmail(input("claim"), deps);
  assert.equal(result.emailStatus, "processing");
  assert.equal(result.emailAttempts, 1);
  assert.equal(result.version, 3);
  assert.deepEqual(events.slice(-4), ["record:save", "audit", "transaction:commit", "session:end"]);
  assert.equal(record.emailLeaseToken, "lease-current");
  assert.deepEqual(queryOptions, [10000], "outbox record lookup must have a bounded server execution time");
});


test("does not return a successful outbox transition when tenant transaction commit fails", async () => {
  const { deps, events, record } = harness({ commitFailure: true });
  await assert.rejects(() => transitionNotificationOutboxEmail(input("claim"), deps), /transaction commit failed/);
  assert.equal(record.emailStatus, "processing");
  assert.ok(events.includes("record:save"));
  assert.ok(events.includes("audit"));
  assert.ok(!events.includes("transaction:commit"));
  assert.ok(events.includes("transaction:abort"));
  assert.equal(events.at(-1), "session:end");
});

test("only the current unexpired lease can complete and mark delivery sent", async () => {
  const state = harness({ status: "processing", attempts: 1 });
  state.deps.NotificationOutbox.findOne = () => ({
    maxTimeMS(value) { assert.equal(value, 10000); return this; },
    session: async () => ({
      ...state.record,
      emailLeaseToken: "lease-current",
      emailLeaseExpiresAt: new Date("2026-12-29T18:01:00.000Z"),
      async save({ session }) { assert.ok(session); this.version += 1; },
    }),
  });
  const result = await transitionNotificationOutboxEmail(input("complete"), state.deps);
  assert.equal(result.emailStatus, "sent");
  assert.equal(result.version, 3);
});

test("stale versions, unauthorized workers and legacy unversioned records fail closed", async () => {
  const stale = harness({ version: 3 });
  await assert.rejects(() => transitionNotificationOutboxEmail(input("claim"), stale.deps), /VERSION_CONFLICT/);
  const denied = harness({ authorized: false });
  await assert.rejects(() => transitionNotificationOutboxEmail(input("claim"), denied.deps), /NOT_AUTHORIZED/);
  const legacy = harness({ version: null });
  await assert.rejects(() => transitionNotificationOutboxEmail(input("claim"), legacy.deps), /MIGRATION_REQUIRED/);
});

test("save failure aborts the transaction before audit is appended", async () => {
  const { deps, events } = harness({ saveFails: true });
  await assert.rejects(() => transitionNotificationOutboxEmail(input("claim"), deps), /outbox save failed/);
  assert.ok(!events.includes("audit"));
  assert.ok(events.includes("transaction:abort"));
});

test("failure records bounded retry state only for the active lease", async () => {
  const { deps, record } = harness({ status: "processing", attempts: 1 });
  record.emailLeaseToken = "lease-current";
  record.emailLeaseExpiresAt = new Date("2026-12-29T18:01:00.000Z");
  const result = await transitionNotificationOutboxEmail(input("fail", { errorCode: "SMTP_TIMEOUT" }), deps);
  assert.equal(result.emailStatus, "failed");
  assert.equal(record.emailErrorCode, "SMTP_TIMEOUT");
  assert.equal(record.emailLeaseToken, null);
});

test("service source and model require optimistic version fencing", async () => {
  const source = await readFile(new URL("./models/NotificationOutbox.ts", import.meta.url), "utf8");
  assert.match(source, /versionKey: 'version', optimisticConcurrency: true/);
  assert.match(source, /optimisticConcurrency: true/);
});
