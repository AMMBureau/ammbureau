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
  const invited = invite({ inviteeMfaEnabled: false });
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
