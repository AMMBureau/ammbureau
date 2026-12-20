import test from "node:test";
import assert from "node:assert/strict";
import { createMemberBlock, revokeMemberBlock, areMembersBlocked } from "./memberBlockingLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1", blockedMemberTenantId: "tenant-1" };
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const block = () => createMemberBlock({ id: "block-1", tenantId: "tenant-1", blockedMemberId: "member-2" }, member, context);
test("member creates and revokes own block with audit lineage", () => {
  const active = block();
  assert.equal(areMembersBlocked([active], "tenant-1", "member-1", "member-2"), true);
  const revoked = revokeMemberBlock(active, member, { ...context, reasonCode: "MEMBER_REQUEST" });
  assert.equal(revoked.status, "revoked");
  assert.equal(areMembersBlocked([revoked], "tenant-1", "member-1", "member-2"), false);
  assert.equal(revoked.lastAuditEventId, "audit-1");
});
test("blocks reject self, cross-tenant and duplicate records", () => {
  assert.throws(() => createMemberBlock({ id: "b", tenantId: "tenant-1", blockedMemberId: "member-1" }, member, context), /SELF_BLOCK_NOT_ALLOWED/);
  assert.throws(() => createMemberBlock({ id: "b", tenantId: "tenant-1", blockedMemberId: "member-2" }, member, { ...context, blockedMemberTenantId: "tenant-2" }), /BLOCK_TARGET_TENANT_MISMATCH/);
  assert.throws(() => createMemberBlock({ id: "b", tenantId: "tenant-1", blockedMemberId: "member-2" }, member, { ...context, activeBlockAlreadyExists: true }), /ACTIVE_BLOCK_ALREADY_EXISTS/);
});
test("only block owner can revoke; other party cannot remove a block", () => {
  assert.throws(() => revokeMemberBlock(block(), { id: "member-2", tenantId: "tenant-1" }, { ...context, reasonCode: "REQUEST" }), /BLOCK_OWNER_REQUIRED/);
});
test("bilateral lookup ignores revoked and cross-tenant blocks", () => {
  const active = block();
  assert.equal(areMembersBlocked([active], "tenant-2", "member-1", "member-2"), false);
  assert.equal(areMembersBlocked([{ ...active, status: "revoked" }], "tenant-1", "member-1", "member-2"), false);
});
