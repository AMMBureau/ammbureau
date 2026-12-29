import test from "node:test";
import assert from "node:assert/strict";
import { createMemberBlock, revokeMemberBlock, areMembersBlocked } from "./memberBlockingLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1", blockedMemberTenantId: "tenant-1" };
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const block = () => createMemberBlock({ id: "block-1", tenantId: "tenant-1", blockedMemberId: "member-2" }, member, context);
test("member creates and revokes own block with audit lineage", () => {
  const active = block();
  assert.equal(areMembersBlocked([active], "tenant-1", "member-1", "member-2"), true);
  const revoked = revokeMemberBlock(active, member, { ...context, expectedVersion: 0, reasonCode: "MEMBER_REQUEST" });
  assert.equal(revoked.status, "revoked");
  assert.equal(areMembersBlocked([revoked], "tenant-1", "member-1", "member-2"), false);
  assert.equal(revoked.lastAuditEventId, "audit-1");
  assert.equal(active.version, 0);
  assert.equal(revoked.version, 1);
});
test("block creation rejects accessor-backed inputs without invoking getters", () => {
  let getterCalls = 0;
  const command = {
    id: "block-1",
    tenantId: "tenant-1",
    blockedMemberId: "member-2",
    get reasonCode() { getterCalls += 1; return "REQUEST"; },
  };
  assert.throws(() => createMemberBlock(command, member, context), /ACCESSOR_BLOCK_COMMAND_REJECTED/);
  const actor = {
    id: "member-1",
    get tenantId() { getterCalls += 1; return "tenant-1"; },
  };
  assert.throws(() => createMemberBlock({ id: "b", tenantId: "tenant-1", blockedMemberId: "member-2" }, actor, context), /ACCESSOR_BLOCK_ACTOR_REJECTED/);
  assert.equal(getterCalls, 0);
});
test("block creation rejects custom-prototype command, actor and context records", () => {
  const command = Object.assign(Object.create({ id: "b" }), { tenantId: "tenant-1", blockedMemberId: "member-2" });
  assert.throws(() => createMemberBlock(command, member, context), /INVALID_BLOCK_COMMAND_RECORD/);
  const actor = Object.assign(Object.create({ id: "member-1" }), { tenantId: "tenant-1" });
  assert.throws(() => createMemberBlock({ id: "b", tenantId: "tenant-1", blockedMemberId: "member-2" }, actor, context), /INVALID_BLOCK_ACTOR_RECORD/);
  const unsafeContext = Object.assign(Object.create({ blockedMemberTenantId: "tenant-1" }), context);
  assert.throws(() => createMemberBlock({ id: "b", tenantId: "tenant-1", blockedMemberId: "member-2" }, member, unsafeContext), /INVALID_BLOCK_CONTEXT_RECORD/);
});
test("blocks reject self, cross-tenant and duplicate records", () => {
  assert.throws(() => createMemberBlock({ id: "b", tenantId: "tenant-1", blockedMemberId: "member-1" }, member, context), /SELF_BLOCK_NOT_ALLOWED/);
  assert.throws(() => createMemberBlock({ id: "b", tenantId: "tenant-1", blockedMemberId: "member-2" }, member, { ...context, blockedMemberTenantId: "tenant-2" }), /BLOCK_TARGET_TENANT_MISMATCH/);
  assert.throws(() => createMemberBlock({ id: "b", tenantId: "tenant-1", blockedMemberId: "member-2" }, member, { ...context, activeBlockAlreadyExists: true }), /ACTIVE_BLOCK_ALREADY_EXISTS/);
});

test("block revocation rejects accessor-backed and custom-prototype records without invoking getters", () => {
  const active = block();
  let getterCalls = 0;
  const accessor = { ...active };
  Object.defineProperty(accessor, "status", { enumerable: true, get() { getterCalls += 1; return "active"; } });
  assert.throws(() => revokeMemberBlock(accessor, member, { ...context, expectedVersion: 0, reasonCode: "REQUEST" }), /ACCESSOR_BLOCK_REJECTED/);
  assert.equal(getterCalls, 0);
  const inherited = Object.assign(Object.create({ extra: true }), active);
  assert.throws(() => revokeMemberBlock(inherited, member, { ...context, expectedVersion: 0, reasonCode: "REQUEST" }), /INVALID_BLOCK/);
});
test("only block owner can revoke; other party cannot remove a block", () => {
  assert.throws(() => revokeMemberBlock(block(), { id: "member-2", tenantId: "tenant-1" }, { ...context, expectedVersion: 0, reasonCode: "REQUEST" }), /BLOCK_OWNER_REQUIRED/);
});
test("bilateral lookup denies cross-tenant evidence and ignores only same-tenant revoked blocks", () => {
  const active = block();
  assert.equal(areMembersBlocked([active], "tenant-2", "member-1", "member-2"), true);
  assert.equal(areMembersBlocked([{ ...active, tenantId: "tenant-2" }], "tenant-1", "member-1", "member-2"), true);
  assert.equal(areMembersBlocked([{ ...active, status: "revoked" }], "tenant-1", "member-1", "member-2"), false);
});
test("bilateral lookup rejects sparse/custom arrays and custom-prototype records", () => {
  const sparse = [];
  sparse.length = 1;
  assert.equal(areMembersBlocked(sparse, "tenant-1", "member-1", "member-2"), true);
  const customArray = [block()];
  customArray.extra = "unexpected";
  assert.equal(areMembersBlocked(customArray, "tenant-1", "member-1", "member-2"), true);
  const customRecord = Object.assign(Object.create({ inherited: true }), block());
  assert.equal(areMembersBlocked([customRecord], "tenant-1", "member-1", "member-2"), true);
});
test("block lookup fails closed when evidence is missing or malformed", () => {
  const active = block();
  assert.equal(areMembersBlocked(null, "tenant-1", "member-1", "member-2"), true);
  assert.equal(areMembersBlocked([active, null], "tenant-1", "member-1", "member-2"), true);
  assert.equal(areMembersBlocked([{ ...active, blockedMemberId: undefined }], "tenant-1", "member-1", "member-2"), true);
  assert.equal(areMembersBlocked([active], "", "member-1", "member-2"), true);
  assert.equal(areMembersBlocked([active], "tenant-1", "member-1", ""), true);
});
test("block lookup rejects inherited and accessor-backed block evidence", () => {
  const active = block();
  const inherited = Object.assign(Object.create({ status: "active" }), {
    tenantId: active.tenantId,
    blockerMemberId: active.blockerMemberId,
    blockedMemberId: active.blockedMemberId,
  });
  assert.equal(areMembersBlocked([inherited], "tenant-1", "member-1", "member-2"), true);
  let getterCalls = 0;
  const accessor = {
    tenantId: active.tenantId,
    blockerMemberId: active.blockerMemberId,
    blockedMemberId: active.blockedMemberId,
    get status() { getterCalls += 1; return "revoked"; },
  };
  assert.equal(areMembersBlocked([accessor], "tenant-1", "member-1", "member-2"), true);
  assert.equal(getterCalls, 0);
});
test("unknown block lifecycle states never establish clearance", () => {
  const active = block();
  for (const status of ["pending", "deleted", "expired", "suspended", "ACTIVE", ""]) {
    assert.equal(
      areMembersBlocked([{ ...active, status }], "tenant-1", "member-1", "member-2"),
      true,
      `status ${JSON.stringify(status)} must fail closed`,
    );
  }
});


test("member block creation and revocation require explicit canonical caller time", () => {
  const command = { id: "block-no-clock", tenantId: "tenant-1", blockedMemberId: "member-2" };
  const { now: omittedCreateTime, ...createContext } = context;
  assert.throws(() => createMemberBlock(command, member, createContext), /MEMBER_BLOCK_NOW_REQUIRED/);
  const active = block();
  assert.throws(() => revokeMemberBlock(active, member, { auditEventId: "audit-1", expectedVersion: 0, reasonCode: "REQUEST" }), /MEMBER_BLOCK_NOW_REQUIRED/);
  assert.throws(() => createMemberBlock(command, member, { ...context, now: "2026-12-20T12:00:00Z" }), /INVALID_NOW/);
});


test("block revocation requires the version read and rejects stale writers", () => {
  const active = block();
  assert.throws(() => revokeMemberBlock(active, member, { ...context, reasonCode: "REQUEST" }), /EXPECTED_BLOCK_VERSION_REQUIRED/);
  assert.throws(() => revokeMemberBlock(active, member, { ...context, expectedVersion: 1, reasonCode: "REQUEST" }), /BLOCK_VERSION_CONFLICT/);
  const revoked = revokeMemberBlock(active, member, { ...context, expectedVersion: 0, reasonCode: "REQUEST" });
  assert.equal(revoked.version, 1);
});
