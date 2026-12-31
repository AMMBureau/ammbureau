import test from "node:test";
import assert from "node:assert/strict";
import { setMemberSafetyBlock } from "./memberSafetyBlockService.mjs";

const tenantScope = { tenantId: "0123456789abcdef01234567", tenantSlug: "tenant-a" };
const actorId = "abcdef0123456789abcdef01";
const targetAccountId = "111111111111111111111111";

function harness({ existing = null, authorized = true, target = true, commitFailure = false } = {}) {
  const events = [];
  const blocks = [];
  const audits = [];
  const queryBounds = [];
  const session = {
    async withTransaction(callback) {
      const blockCount = blocks.length;
      const auditCount = audits.length;
      events.push("transaction:start");
      try {
        const value = await callback();
        if (commitFailure) throw new Error("transaction commit failed");
        events.push("transaction:commit");
        return value;
      } catch (error) {
        blocks.splice(blockCount);
        audits.splice(auditCount);
        events.push("transaction:abort");
        throw error;
      }
    },
    async endSession() { events.push("session:end"); },
  };
  const deps = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant(scope, callback) { assert.equal(scope.tenantId, tenantScope.tenantId); return callback(); },
    AuditLog: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].targetType, "Block");
      audits.push(...rows);
      events.push("audit");
    } },
    NotificationOutbox: { async create() { throw new Error("no notification expected"); } },
    Account: { findOne(filter) {
      assert.deepEqual(filter, { _id: targetAccountId, tenantId: tenantScope.tenantId, active: true });
      return { maxTimeMS() { return this; }, session: async () => null, select() { return { maxTimeMS(value) {
        queryBounds.push(value);
        return { session: async () => target ? { _id: targetAccountId } : null };
      } }; } };
    } },
    Block: {
      findOne(filter) {
        assert.deepEqual(filter, { tenantId: tenantScope.tenantId, blockerId: actorId, blockedAccountId: targetAccountId });
        return { session: async () => null, maxTimeMS(value) {
          queryBounds.push(value);
          return { session: async () => existing };
        } };
      },
      async create(rows, options) {
        assert.equal(options.session, session);
        assert.equal(rows[0].tenantId, tenantScope.tenantId);
        events.push("block:create");
        const created = { ...rows[0], _id: "222222222222222222222222", version: 0 };
        blocks.push(created);
        return [created];
      },
    },
    authorizeBlock: async (context) => {
      assert.equal(context.actorId, actorId);
      assert.equal(context.targetAccountId, targetAccountId);
      events.push("authorize");
      return authorized;
    },
  };
  return { deps, events, session, blocks, audits, queryBounds };
}
const input = (operation, extra = {}) => ({
  tenantScope, actorId, targetAccountId, operation, ...extra,
});

test("creates a tenant-scoped block and audit entry in one transaction", async () => {
  const { deps, events, session, queryBounds } = harness();
  const result = await setMemberSafetyBlock(input("block"), deps);
  assert.deepEqual(queryBounds, [10_000, 10_000]);
  assert.equal(result.blocked, true);
  assert.equal(result.changed, true);
  assert.equal(result.version, 0);
  assert.ok(events.includes("block:create"));
  assert.ok(events.includes("audit"));
  assert.deepEqual(events.slice(-3), ["audit", "transaction:commit", "session:end"]);
});

test("fails closed when the block query adapter cannot enforce maxTimeMS", async () => {
  const h = harness();
  h.deps.Account.findOne = () => ({ select: () => ({ session: async () => ({ _id: targetAccountId }) }) });
  await assert.rejects(() => setMemberSafetyBlock(input("block"), h.deps),
    /MEMBER_SAFETY_BLOCK_TARGET_QUERY_INVALID/);
  assert.equal(h.blocks.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(!h.events.includes("block:create"));
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("does not report a block or retain block/audit writes when transaction commit fails", async () => {
  const h = harness({ commitFailure: true });
  await assert.rejects(() => setMemberSafetyBlock(input("block"), h.deps), /transaction commit failed/);
  assert.equal(h.blocks.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("block:create"));
  assert.ok(h.events.includes("audit"));
  assert.ok(h.events.includes("transaction:abort"));
  assert.ok(!h.events.includes("transaction:commit"));
  assert.equal(h.events.at(-1), "session:end");
});

test("idempotent block request does not create a duplicate record", async () => {
  const { deps, events, queryBounds } = harness({ existing: { _id: "existing", version: 0 } });
  const result = await setMemberSafetyBlock(input("block"), deps);
  assert.deepEqual(queryBounds, [10_000, 10_000]);
  assert.equal(result.changed, false);
  assert.ok(!events.includes("block:create"));
});

test("unblocks only the expected version of the actor's own directed block", async () => {
  const existing = { _id: "existing", version: 4, async deleteOne({ session }) {
    assert.ok(session);
  } };
  const { deps, queryBounds } = harness({ existing });
  const result = await setMemberSafetyBlock(input("unblock", { expectedVersion: 4 }), deps);
  assert.deepEqual(queryBounds, [10_000]);
  assert.equal(result.blocked, false);
  assert.equal(result.changed, true);
});

test("rejects stale unblock version and aborts audit transaction", async () => {
  const existing = { _id: "existing", version: 4, async deleteOne() { throw new Error("must not delete"); } };
  const { deps, events } = harness({ existing });
  await assert.rejects(() => setMemberSafetyBlock(input("unblock", { expectedVersion: 3 }), deps), /VERSION_CONFLICT/);
  assert.ok(events.includes("transaction:abort"));
  assert.ok(!events.includes("audit"));
});

test("fails closed for unauthorized, missing, inactive or cross-tenant targets", async () => {
  const denied = harness({ authorized: false });
  await assert.rejects(() => setMemberSafetyBlock(input("block"), denied.deps), /NOT_AUTHORIZED/);
  const missing = harness({ target: false });
  await assert.rejects(() => setMemberSafetyBlock(input("block"), missing.deps), /TARGET_NOT_FOUND/);
});

test("rejects self-blocking and malformed version before opening a transaction", async () => {
  const { deps, events } = harness();
  await assert.rejects(() => setMemberSafetyBlock(input("block", { targetAccountId: actorId }), deps), /ARGUMENTS_INVALID/);
  await assert.rejects(() => setMemberSafetyBlock(input("unblock", { expectedVersion: -1 }), deps), /ARGUMENTS_INVALID/);
  assert.deepEqual(events, []);
});

test("missing block on unblock is an idempotent no-op", async () => {
  const { deps } = harness();
  const result = await setMemberSafetyBlock(input("unblock", { expectedVersion: 0 }), deps);
  assert.equal(result.blocked, false);
  assert.equal(result.changed, false);
});


test("allows revocation of an existing block after the target account becomes inactive", async () => {
  const existing = { _id: "existing", version: 4, async deleteOne({ session }) { assert.ok(session); } };
  const { deps } = harness({ existing, target: false });
  const result = await setMemberSafetyBlock(input("unblock", { expectedVersion: 4 }), deps);
  assert.equal(result.changed, true);
  assert.equal(result.blocked, false);
});
test("does not invent a version for a legacy block record", async () => {
  const { deps } = harness({ existing: { _id: "legacy" } });
  const result = await setMemberSafetyBlock(input("block"), deps);
  assert.equal(result.changed, false);
  assert.equal(result.version, null);
});
