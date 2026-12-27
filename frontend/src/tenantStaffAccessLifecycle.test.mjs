import test from "node:test";
import assert from "node:assert/strict";
import { createTenantStaffInvite, transitionTenantStaffMembership, hasTenantPermission } from "./tenantStaffAccessLifecycle.mjs";
const ctx = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1", inviteeTenantId: "tenant-1", inviteeEligible: true, membershipAlreadyExists: false, inviteeMfaEnabled: true };
const owner = { id: "owner-1", tenantId: "tenant-1", role: "tenant_owner" };
const admin = { id: "admin-1", tenantId: "tenant-1", role: "tenant_admin" };
const staff = { id: "staff-1", tenantId: "tenant-1", role: "member" };
const tenant = { id: "tenant-1" };
const invite = (extra = {}) => createTenantStaffInvite(tenant, { membershipId: "membership-1", userId: "staff-1", role: "verification_reviewer", expiresAt: "2026-12-21T12:00:00.000Z" }, owner, { ...ctx, ...extra });
const step = (record, type, actor, fields = {}, extra = {}) => transitionTenantStaffMembership(record, { type, ...fields }, actor, { now: ctx.now, auditEventId: ctx.auditEventId, ...extra });
test("tenant owner invites eligible staff and invitee accepts with explicit consent and MFA", () => {
  const invited = invite();
  assert.equal(invited.status, "invited");
  assert.throws(() => step(invited, "accept", staff), /STAFF_CONSENT_REQUIRED/);
  const accepted = step(invited, "accept", staff, {}, { explicitConsent: true, mfaEnabled: true });
  assert.equal(accepted.status, "active");
});
test("least privilege prevents tenant admins from granting or suspending admins", () => {
  assert.throws(() => createTenantStaffInvite(tenant, { membershipId: "m", userId: "new-user", role: "tenant_admin", expiresAt: "2026-12-21T12:00:00.000Z" }, admin, ctx), /TENANT_ADMIN_CANNOT_GRANT_ADMIN/);
  const invited = invite();
  const active = step(invited, "accept", staff, {}, { explicitConsent: true, mfaEnabled: true });
  assert.throws(() => step(active, "change-role", admin, { role: "tenant_admin" }, { targetMfaEnabled: true }), /TENANT_OWNER_REQUIRED/);
});
test("owner role changes require another owner and MFA for privileged grants", () => {
  assert.throws(() => invite({ inviteeMfaEnabled: false }), /STAFF_MFA_REQUIRED/);
  const active = step(invite(), "accept", staff, {}, { explicitConsent: true, mfaEnabled: true });
  assert.throws(() => step(active, "change-role", owner, { role: "moderator" }, { targetMfaEnabled: false }), /STAFF_MFA_REQUIRED/);
  assert.throws(() => step(active, "change-role", owner, { role: "tenant_owner" }, { targetMfaEnabled: true }), /TENANT_STAFF_ROLE_NOT_ALLOWED/);
});
test("last tenant owner cannot be suspended or revoked; admin cannot revoke admin", () => {
  const ownerMembership = { id: "owner-membership", tenantId: "tenant-1", userId: "owner-2", role: "tenant_owner", status: "active" };
  assert.throws(() => step(ownerMembership, "suspend", owner, { reasonCode: "REVIEW" }, { activeOwnerCount: 1 }), /LAST_TENANT_OWNER_PROTECTED/);
  assert.throws(() => step(ownerMembership, "revoke", owner, { reasonCode: "REVIEW" }, { activeOwnerCount: 1 }), /LAST_TENANT_OWNER_PROTECTED/);
  const adminMembership = { id: "admin-membership", tenantId: "tenant-1", userId: "admin-2", role: "tenant_admin", status: "active" };
  assert.throws(() => step(adminMembership, "revoke", admin, { reasonCode: "REVIEW" }), /TENANT_ADMIN_CANNOT_REVOKE_ADMIN/);
});
test("tenant and audit scope are mandatory and permissions are role-scoped", () => {
  const active = step(invite(), "accept", staff, {}, { explicitConsent: true, mfaEnabled: true });
  assert.throws(() => transitionTenantStaffMembership(active, { type: "suspend", reasonCode: "X" }, { ...owner, tenantId: "tenant-2" }, { now: ctx.now, auditEventId: "audit-1" }), /TENANT_SCOPE_MISMATCH/);
  assert.throws(() => transitionTenantStaffMembership(active, { type: "suspend", reasonCode: "X" }, owner, { now: ctx.now }), /INVALID_AUDIT_EVENT_ID/);
  assert.equal(hasTenantPermission(active, "verification.review"), true);
  assert.equal(hasTenantPermission(active, "deployment.manage"), false);
  assert.equal(hasTenantPermission({ ...active, status: "suspended" }, "verification.review"), false);
});


test("tenant staff lifecycle rejects inherited and accessor-backed trust-boundary records before reading them", () => {
  let getterCalls = 0;
  const inheritedActor = Object.assign(Object.create({ role: "tenant_owner" }), { id: owner.id, tenantId: owner.tenantId });
  const accessorCommand = Object.defineProperty({ membershipId: "m", userId: "u", role: "support_agent", expiresAt: "2026-12-21T12:00:00.000Z" }, "userId", {
    enumerable: true, get() { getterCalls += 1; return "u"; },
  });
  assert.throws(() => createTenantStaffInvite(tenant, accessorCommand, owner, ctx), /ACCESSOR_TENANT_STAFF_COMMAND_REJECTED/);
  const accessorActor = Object.defineProperty({ tenantId: owner.tenantId, role: owner.role }, "id", {
    enumerable: true, get() { getterCalls += 1; return owner.id; },
  });
  assert.throws(() => createTenantStaffInvite(tenant, { membershipId: "m", userId: "u", role: "support_agent", expiresAt: "2026-12-21T12:00:00.000Z" }, accessorActor, ctx), /ACCESSOR_TENANT_STAFF_ACTOR_REJECTED/);
  assert.throws(() => createTenantStaffInvite(tenant, { membershipId: "m", userId: "u", role: "support_agent", expiresAt: "2026-12-21T12:00:00.000Z" }, inheritedActor, ctx), /INVALID_TENANT_STAFF_ACTOR_RECORD/);
  const accessorContext = Object.defineProperty({ ...ctx }, "inviteeEligible", {
    enumerable: true, get() { getterCalls += 1; return true; },
  });
  assert.throws(() => createTenantStaffInvite(tenant, { membershipId: "m", userId: "u", role: "support_agent", expiresAt: "2026-12-21T12:00:00.000Z" }, owner, accessorContext), /ACCESSOR_TENANT_STAFF_CONTEXT_REJECTED/);
  assert.equal(getterCalls, 0);
});

test("tenant permission checks fail closed for inherited or accessor-backed memberships", () => {
  let calls = 0;
  const inherited = Object.assign(Object.create({ status: "active", role: "tenant_owner" }), {});
  const accessor = Object.defineProperty({}, "status", { enumerable: true, get() { calls += 1; return "active"; } });
  assert.equal(hasTenantPermission(inherited, "tenant.read"), false);
  assert.equal(hasTenantPermission(accessor, "tenant.read"), false);
  assert.equal(calls, 0);
});


test("tenant staff lifecycle requires explicit canonical UTC time and snapshots caller inputs", () => {
  const tenant = { id: "tenant-1" };
  const owner = { id: "owner-1", tenantId: "tenant-1", role: "tenant_owner" };
  const command = { membershipId: "membership-1", userId: "member-2", role: "support_agent" };
  const missingClock = { auditEventId: "audit-1", inviteeTenantId: "tenant-1", inviteeEligible: true, membershipAlreadyExists: false };
  assert.throws(() => createTenantStaffInvite(tenant, command, owner, missingClock), /TENANT_STAFF_NOW_REQUIRED/);
  const invalidClock = { ...missingClock, now: "2026-12-20T12:00:00Z" };
  assert.throws(() => createTenantStaffInvite(tenant, command, owner, invalidClock), /INVALID_NOW/);
  let calls = 0;
  const hostileActor = Object.defineProperty({ id: "owner-1", tenantId: "tenant-1" }, "role", { enumerable: true, get() { calls += 1; return "tenant_owner"; } });
  assert.throws(() => createTenantStaffInvite(tenant, command, hostileActor, { ...missingClock, now: "2026-12-20T12:00:00.000Z" }), /ACCESSOR_TENANT_STAFF_ACTOR_REJECTED/);
  assert.equal(calls, 0);
});
