import test from "node:test";
import assert from "node:assert/strict";
import { transitionDataRightsRequest } from "./dataRightsRequestService.mjs";

const tenantScope = { tenantId: "0123456789abcdef01234567", tenantSlug: "tenant-a" };
const subjectId = "111111111111111111111111";
const reviewerId = "222222222222222222222222";
const approverId = "333333333333333333333333";
const requestId = "444444444444444444444444";
const now = "2026-12-29T18:00:00.000Z";

function harness({ status = "pending", version = 2, reviewedBy, accountId = subjectId, authorized = true, saveFails = false, commitFailure = false, abortOnSaveSignal, abortOnLoadSignal, abortOnAuthorizationSignal } = {}) {
  const events = [];
  const audits = [];
  const outbox = [];
  const queryBounds = [];
  let request;
  const session = {
    async withTransaction(callback) {
      const requestSnapshot = request ? { ...request } : null;
      const auditCount = audits.length;
      const outboxCount = outbox.length;
      events.push("transaction:start");
      try {
        const result = await callback();
        if (commitFailure) throw new Error("transaction commit failed");
        events.push("transaction:commit");
        return result;
      } catch (error) {
        if (requestSnapshot) Object.assign(request, requestSnapshot);
        audits.splice(auditCount);
        outbox.splice(outboxCount);
        events.push("transaction:abort");
        throw error;
      }
    },
    async endSession() { events.push("session:end"); },
  };
  request = {
    _id: requestId, accountId, requestType: "account_deletion", status, version,
    reviewedBy, reviewedAt: reviewedBy ? new Date("2026-12-28T18:00:00.000Z") : undefined,
    approvedBy: undefined, approvedAt: undefined,
    async save({ session: usedSession }) {
      assert.equal(usedSession, session);
      events.push("request:save");
      if (saveFails) throw new Error("request save failed");
      this.version += 1;
      abortOnSaveSignal?.abort(new Error("caller disconnected"));
    },
  };
  const deps = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant(scope, callback) { events.push("tenant:" + scope.tenantId); return callback(); },
    DataRightsRequest: {
      findOne(filter) {
        assert.deepEqual(filter, { _id: requestId, tenantId: tenantScope.tenantId });
        return { maxTimeMS(value) { queryBounds.push(value); return { session: async (usedSession) => { assert.equal(usedSession, session); events.push("request:load"); abortOnLoadSignal?.abort(new Error("caller disconnected during load")); return request; } }; } };
      },
    },
    authorizeDataRightsActor: async (context) => {
      assert.equal(context.session, session);
      events.push("authorize:" + context.command);
      abortOnAuthorizationSignal?.abort(new Error("caller disconnected during authorization"));
      return authorized;
    },
    AuditLog: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].targetType, "DataRightsRequest");
      audits.push(...rows);
      events.push("audit");
    } },
    NotificationOutbox: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].tenantId, tenantScope.tenantId);
      assert.equal(rows[0].recipientAccountId, subjectId);
      outbox.push(...rows);
      events.push("outbox");
    } },
  };
  return { deps, events, request, session, audits, outbox, queryBounds };
}
const input = (actorId, command, overrides = {}) => ({
  tenantScope, actorId, requestId, expectedVersion: 2, command, now, ...overrides,
});

test("starts independent review with tenant-scoped save, audit and notification in one transaction", async () => {
  const { deps, events, request, queryBounds } = harness();
  const result = await transitionDataRightsRequest(input(reviewerId, "start-review"), deps);
  assert.deepEqual(queryBounds, [10000]);
  assert.deepEqual(result, { requestId, status: "in_review", version: 3 });
  assert.equal(String(request.reviewedBy), reviewerId);
  assert.deepEqual(events.slice(-5), ["request:save", "outbox", "audit", "transaction:commit", "session:end"]);
  assert.ok(events.includes("audit"));
});

test("approval requires a different actor from the recorded reviewer", async () => {
  const { deps, request } = harness({ status: "in_review", reviewedBy: reviewerId });
  const result = await transitionDataRightsRequest(input(approverId, "approve"), deps);
  assert.deepEqual(result, { requestId, status: "approved", version: 3 });
  assert.equal(String(request.approvedBy), approverId);
});

test("rejects approval by the reviewer and refuses stale versions", async () => {
  const sameReviewer = harness({ status: "in_review", reviewedBy: reviewerId });
  await assert.rejects(() => transitionDataRightsRequest(input(reviewerId, "approve"), sameReviewer.deps), /INDEPENDENT_APPROVAL_REQUIRED/);
  const stale = harness({ version: 3 });
  await assert.rejects(() => transitionDataRightsRequest(input(reviewerId, "start-review"), stale.deps), /VERSION_CONFLICT/);
  assert.ok(!stale.events.includes("request:save"));
});

test("rejection records review evidence but never approval evidence", async () => {
  const { deps, request } = harness();
  const result = await transitionDataRightsRequest(input(reviewerId, "reject", { reason: "Insufficient identity evidence" }), deps);
  assert.equal(result.status, "rejected");
  assert.equal(String(request.reviewedBy), reviewerId);
  assert.equal(request.approvedBy, undefined);
  assert.equal(request.resolutionNote, "Insufficient identity evidence");
});

test("only the data subject may cancel a pending request", async () => {
  const { deps, request } = harness();
  const result = await transitionDataRightsRequest(input(subjectId, "cancel", { reason: "No longer needed" }), deps);
  assert.equal(result.status, "cancelled");
  assert.equal(request.resolutionNote, "No longer needed");
  const other = harness();
  await assert.rejects(() => transitionDataRightsRequest(input(reviewerId, "cancel", { reason: "cancel" }), other.deps), /SUBJECT_CANCELLATION_ONLY/);
});

test("authorization failure and persistence failure abort audit and outbox", async () => {
  const denied = harness({ authorized: false });
  await assert.rejects(() => transitionDataRightsRequest(input(reviewerId, "start-review"), denied.deps), /ACTOR_NOT_AUTHORIZED/);
  assert.ok(!denied.events.includes("audit"));
  const failed = harness({ saveFails: true });
  await assert.rejects(() => transitionDataRightsRequest(input(reviewerId, "start-review"), failed.deps), /request save failed/);
  assert.ok(!failed.events.includes("audit"));
  assert.ok(!failed.events.includes("outbox"));
});

test("does not report request success or retain request/audit/outbox writes when transaction commit fails", async () => {
  const h = harness({ commitFailure: true });
  await assert.rejects(
    () => transitionDataRightsRequest(input(reviewerId, "start-review"), h.deps),
    /transaction commit failed/,
  );
  assert.equal(h.request.status, "pending");
  assert.equal(h.request.version, 2);
  assert.equal(h.request.reviewedBy, undefined);
  assert.equal(h.audits.length, 0);
  assert.equal(h.outbox.length, 0);
  assert.ok(h.events.includes("request:save"));
  assert.ok(h.events.includes("outbox"));
  assert.ok(h.events.includes("audit"));
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("transaction:commit"));
  assert.equal(h.events.at(-1), "session:end");
});

test("pre-aborted caller signal prevents session acquisition", async () => {
  const h = harness();
  const controller = new AbortController();
  controller.abort(new Error("caller disconnected"));
  await assert.rejects(
    () => transitionDataRightsRequest(input(reviewerId, "start-review", { signal: controller.signal }), h.deps),
    /caller disconnected/,
  );
  assert.deepEqual(h.events, []);
});

test("caller cancellation during data-rights persistence rolls back request and prevents audit", async () => {
  const controller = new AbortController();
  const h = harness({ abortOnSaveSignal: controller });
  await assert.rejects(
    () => transitionDataRightsRequest(input(reviewerId, "start-review", { signal: controller.signal }), h.deps),
    /caller disconnected/,
  );
  assert.equal(h.request.status, "pending");
  assert.equal(h.request.version, 2);
  assert.equal(h.request.reviewedBy, undefined);
  assert.equal(h.audits.length, 0);
  assert.equal(h.outbox.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("passes caller cancellation into authorization and stops before writes when cancellation arrives during load or authorization", async () => {
  for (const phase of ["load", "authorization"]) {
    const controller = new AbortController();
    const h = harness(phase === "load"
      ? { abortOnLoadSignal: controller }
      : { abortOnAuthorizationSignal: controller });
    const authorize = h.deps.authorizeDataRightsActor;
    h.deps.authorizeDataRightsActor = async (context) => {
      assert.equal(context.signal, controller.signal);
      return authorize(context);
    };
    await assert.rejects(
      () => transitionDataRightsRequest(input(reviewerId, "start-review", { signal: controller.signal }), h.deps),
      /caller disconnected/,
    );
    assert.ok(h.events.includes("transaction:abort"));
    assert.ok(!h.events.includes("request:save"));
    assert.ok(!h.events.includes("outbox"));
    assert.equal(h.audits.length, 0);
    assert.equal(h.outbox.length, 0);
    assert.equal(h.events.at(-1), "session:end");
  }
});

test("completion and execution commands are not exposed", async () => {
  const { deps, events } = harness();
  await assert.rejects(() => transitionDataRightsRequest(input(approverId, "complete"), deps), /ARGUMENTS_INVALID/);
  await assert.rejects(() => transitionDataRightsRequest(input(approverId, "execute-erasure"), deps), /ARGUMENTS_INVALID/);
  assert.deepEqual(events, []);
});
