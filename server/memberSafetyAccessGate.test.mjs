import test from "node:test";
import assert from "node:assert/strict";
import { assertMemberInteractionAllowed } from "./memberSafetyAccessGate.mjs";

const tenantId = "0123456789abcdef01234567";
const accountAId = "111111111111111111111111";
const accountBId = "222222222222222222222222";

function dependencies(records = []) {
  const calls = [];
  return {
    calls,
    Block: {
      find(filter) {
        calls.push(filter);
        return {
          limit(value) { calls.push(["limit", value]); return this; },
          maxTimeMS(value) { calls.push(["maxTimeMS", value]); return this; },
          select(fields) { calls.push(fields); return this; },
          lean() { calls.push("lean"); return Promise.resolve(records.slice(0, 1)); },
        };
      },
    },
  };
}
const input = { tenantId, accountAId, accountBId };

test("queries only the authenticated tenant and checks both block directions", async () => {
  const deps = dependencies();
  const result = await assertMemberInteractionAllowed(input, deps);
  assert.deepEqual(result, { allowed: true, tenantId });
  assert.deepEqual(deps.calls[0], {
    tenantId,
    $or: [
      { blockerId: accountAId, blockedAccountId: accountBId },
      { blockerId: accountBId, blockedAccountId: accountAId },
    ],
  });
  assert.deepEqual(deps.calls[1], ["limit", 1]);
  assert.deepEqual(deps.calls[2], ["maxTimeMS", 10_000]);
  assert.equal(deps.calls[3], "tenantId blockerId blockedAccountId");
  assert.equal(deps.calls[4], "lean");
});

test("fails closed when the block access query cannot enforce both time and result bounds", async () => {
  for (const Block of [
    { find: () => ({ maxTimeMS() { return this; }, select() { return this; }, lean() { return Promise.resolve([]); } }) },
    { find: () => ({ limit() { return this; }, select() { return this; }, lean() { return Promise.resolve([]); } }) },
  ]) {
    await assert.rejects(() => assertMemberInteractionAllowed(input, { Block }),
      /MEMBER_SAFETY_ACCESS_CHECK_UNAVAILABLE/);
  }
});

test("denies a block in either direction", async () => {
  for (const [blockerId, blockedAccountId] of [
    [accountAId, accountBId],
    [accountBId, accountAId],
  ]) {
    const deps = dependencies([{ tenantId, blockerId, blockedAccountId }]);
    await assert.rejects(() => assertMemberInteractionAllowed(input, deps), /MEMBER_INTERACTION_BLOCKED/);
  }
});

test("fails closed for malformed and cross-tenant query evidence", async () => {
  await assert.rejects(() => assertMemberInteractionAllowed(input, dependencies([{}])), /MEMBER_INTERACTION_BLOCKED/);
  await assert.rejects(() => assertMemberInteractionAllowed(input, dependencies([
    { tenantId: "aaaaaaaaaaaaaaaaaaaaaaaa", blockerId: accountAId, blockedAccountId: accountBId },
  ])), /MEMBER_INTERACTION_BLOCKED/);
  await assert.rejects(() => assertMemberInteractionAllowed(input, {
    Block: { find: () => { throw new Error("database unavailable"); } },
  }), /MEMBER_SAFETY_ACCESS_CHECK_UNAVAILABLE/);
});

test("rejects malformed identities and hostile accessor input before querying", async () => {
  const deps = dependencies();
  await assert.rejects(() => assertMemberInteractionAllowed({ ...input, accountAId: "bad" }, deps), /ACCOUNT_INVALID/);
  const hostile = Object.defineProperty({}, "tenantId", { enumerable: true, get() { throw new Error("must not run"); } });
  Object.defineProperties(hostile, {
    accountAId: { enumerable: true, value: accountAId },
    accountBId: { enumerable: true, value: accountBId },
  });
  await assert.rejects(() => assertMemberInteractionAllowed(hostile, deps), /INPUT_INVALID/);
  assert.deepEqual(deps.calls, []);
});
