import test from "node:test";
import assert from "node:assert/strict";
import { createMemberBlock, revokeMemberBlock, isMemberPairBlocked } from "./memberBlockLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1", actorStatus: "active", targetTenantId: "tenant-1", targetMemberActive: true, targetIdentityVerified: true, crossTenantInteractionEnabled: false, blockAlreadyExists: false };
const alice = { id: "member-a", tenantId: "tenant-1", role: "member" };
const command = { blockId: "block-1", targetMemberId: "member-b" };
const create = (extra = {}) => createMemberBlock(command, alice, { ...context, ...extra });
test("blocks require verified active participants and are private boolean policy facts", () => {
  const block = create();
  assert.equal(block.status, "active");
  assert.equal(isMemberPairBlocked("member-a", "member-b", [block]), true);
  assert.equal(isMemberPairBlocked("member-b", "member-a", [block]), true);
  assert.equal(isMemberPairBlocked("member-a", "member-c", [block]), false);
});
test("self, inactive, unverified and duplicate block requests fail closed", () => {
  assert.throws(() => createMemberBlock({ blockId: "b", targetMemberId: "member-a" }, alice, context), /SELF_BLOCK_NOT_ALLOWED/);
  assert.throws(() => create({ targetMemberActive: false }), /BLOCK_TARGET_NOT_VERIFIED/);
  assert.throws(() => create({ targetIdentityVerified: false }), /BLOCK_TARGET_NOT_VERIFIED/);
  assert.throws(() => create({ blockAlreadyExists: true }), /BLOCK_ALREADY_EXISTS/);
});
test("cross-tenant blocks require trusted cross-tenant interaction binding", () => {
  assert.throws(() => create({ targetTenantId: "tenant-2" }), /CROSS_TENANT_BLOCK_NOT_ALLOWED/);
  const crossTenant = create({ targetTenantId: "tenant-2", crossTenantInteractionEnabled: true });
  assert.equal(crossTenant.blockedTenantId, "tenant-2");
});
test("only blocker may revoke and audit is mandatory", () => {
  const block = create();
  const revoked = revokeMemberBlock(block, alice, context);
  assert.equal(revoked.status, "revoked");
  assert.throws(() => revokeMemberBlock(block, { id: "member-b", tenantId: "tenant-1", role: "member" }, context), /BLOCK_OWNER_REQUIRED/);
  assert.throws(() => revokeMemberBlock(block, alice, { now: context.now }), /INVALID_AUDIT_EVENT_ID/);
});
