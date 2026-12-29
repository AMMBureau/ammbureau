import test from "node:test";
import assert from "node:assert/strict";
import { updateMemberProfile } from "./memberProfileMutationService.mjs";

const tenantScope = { tenantId: "0123456789abcdef01234567", tenantSlug: "tenant-a" };
const actorId = "abcdef0123456789abcdef01";
const memberId = "111111111111111111111111";

function harness({ version = 4, accountId = actorId, authorized = true, saveFails = false } = {}) {
  const events = [];
  const session = {
    async withTransaction(callback) {
      events.push("transaction:start");
      try { const result = await callback(); events.push("transaction:commit"); return result; }
      catch (error) { events.push("transaction:abort"); throw error; }
    },
    async endSession() { events.push("session:end"); },
  };
  const member = {
    _id: memberId, accountId, version, updatedAt: new Date("2026-12-29T18:00:00.000Z"),
    fields: {},
    set(patch) { Object.assign(this.fields, patch); events.push("member:set"); },
    async save({ session: usedSession }) {
      assert.equal(usedSession, session);
      events.push("member:save");
      if (saveFails) throw new Error("write failed");
      this.version += 1;
    },
  };
  const deps = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant(scope, callback) { events.push("tenant:" + scope.tenantId); return callback(); },
    authorizeMember: async (context) => {
      assert.equal(context.session, session);
      assert.equal(context.tenantId, tenantScope.tenantId);
      events.push("authorize");
      return authorized;
    },
    Member: {
      findOne(filter) {
        assert.deepEqual(filter, { _id: memberId, tenantId: tenantScope.tenantId });
        return { session: async (usedSession) => { assert.equal(usedSession, session); events.push("member:load"); return member; } };
      },
    },
    AuditLog: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].action, "member.profile.updated");
      assert.ok(Array.isArray(rows[0].metadata.changedFields));
      assert.equal("bio" in rows[0].metadata, false);
      assert.equal("displayName" in rows[0].metadata, false);
      events.push("audit");
    } },
    NotificationOutbox: { async create(rows, options) { assert.equal(options.session, session); events.push("outbox"); } },
  };
  return { deps, events, member, session };
}
const input = (overrides = {}) => ({
  tenantScope, actorId, memberId, expectedVersion: 4,
  patch: { displayName: "Amina", bio: "Looking for a respectful introduction." },
  ...overrides,
});

test("updates only the authenticated member with versioned save and atomic audit", async () => {
  const { deps, events, member } = harness();
  const result = await updateMemberProfile(input(), deps);
  assert.deepEqual(result, { memberId, version: 5, updatedAt: "2026-12-29T18:00:00.000Z" });
  assert.equal(member.fields.displayName, "Amina");
  assert.deepEqual(events, ["session:start", "transaction:start", "tenant:" + tenantScope.tenantId, "authorize", "member:load", "member:set", "member:save", "audit", "transaction:commit", "session:end"]);
});

test("rejects stale versions before saving and aborts the audit transaction", async () => {
  const { deps, events } = harness({ version: 5 });
  await assert.rejects(() => updateMemberProfile(input(), deps), /MEMBER_PROFILE_VERSION_CONFLICT/);
  assert.ok(events.includes("transaction:abort"));
  assert.ok(!events.includes("member:save"));
  assert.ok(!events.includes("audit"));
  assert.equal(events.at(-1), "session:end");
});

test("requires active account and membership authorization", async () => {
  const { deps, events } = harness({ authorized: false });
  await assert.rejects(() => updateMemberProfile(input(), deps), /MEMBER_PROFILE_MUTATION_NOT_AUTHORIZED/);
  assert.ok(!events.includes("member:load"));
  assert.equal(events.at(-1), "session:end");
});

test("rejects edits to another member account", async () => {
  const { deps, events } = harness({ accountId: "222222222222222222222222" });
  await assert.rejects(() => updateMemberProfile(input(), deps), /MEMBER_PROFILE_SUBJECT_MISMATCH/);
  assert.ok(!events.includes("member:save"));
  assert.equal(events.at(-1), "session:end");
});

test("save failure aborts the audit transaction", async () => {
  const { deps, events } = harness({ saveFails: true });
  await assert.rejects(() => updateMemberProfile(input(), deps), /write failed/);
  assert.ok(events.includes("transaction:abort"));
  assert.ok(!events.includes("audit"));
  assert.equal(events.at(-1), "session:end");
});

test("rejects protected, unknown, malformed and accessor-backed profile fields before session creation", async () => {
  const { deps, events } = harness();
  await assert.rejects(() => updateMemberProfile(input({ patch: { verificationStatus: "verified" } }), deps), /PATCH_INVALID/);
  await assert.rejects(() => updateMemberProfile(input({ patch: { accountId: actorId } }), deps), /PATCH_INVALID/);
  const hostile = {};
  Object.defineProperty(hostile, "bio", { enumerable: true, get() { throw new Error("must not execute"); } });
  await assert.rejects(() => updateMemberProfile(input({ patch: hostile }), deps), /PATCH_INVALID/);
  assert.deepEqual(events, []);
});

test("discovery visibility accepts only known boolean fields", async () => {
  const { deps, member } = harness();
  const result = await updateMemberProfile(input({
    patch: { discoveryFieldVisibility: { bio: true, country: false } },
  }), deps);
  assert.equal(result.version, 5);
  assert.deepEqual({ ...member.fields.discoveryFieldVisibility }, { bio: true, country: false });
});
