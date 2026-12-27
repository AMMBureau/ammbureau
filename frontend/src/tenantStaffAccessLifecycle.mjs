import { snapshotPlainDataRecord, assertPlainDataRecord } from "./plainDataContract.mjs";
const ROLES = new Set(["tenant_owner", "tenant_admin", "chapter_admin", "moderator", "verification_reviewer", "support_agent", "billing_manager", "read_only"]);
const PRIVILEGED = new Set(["tenant_owner", "tenant_admin", "chapter_admin", "moderator", "verification_reviewer", "billing_manager"]);
const OWNER_ADMIN = new Set(["tenant_owner", "tenant_admin"]);
const PERMISSIONS = {
  tenant_owner: new Set(["tenant.read", "tenant.update", "staff.invite", "staff.change_role", "staff.suspend", "staff.revoke", "chapter.manage", "member.support", "member.moderate", "verification.review", "billing.manage", "audit.read", "privacy.manage", "deployment.manage"]),
  tenant_admin: new Set(["tenant.read", "tenant.update", "staff.invite", "staff.suspend", "staff.revoke", "chapter.manage", "member.support", "member.moderate", "verification.review", "billing.manage", "audit.read", "privacy.manage"]),
  chapter_admin: new Set(["tenant.read", "chapter.manage", "member.support", "audit.read"]),
  moderator: new Set(["tenant.read", "member.moderate", "audit.read"]),
  verification_reviewer: new Set(["tenant.read", "verification.review", "audit.read"]),
  support_agent: new Set(["tenant.read", "member.support"]),
  billing_manager: new Set(["tenant.read", "billing.manage", "audit.read"]),
  read_only: new Set(["tenant.read", "audit.read"]),
};
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function now(context) { if (context.now === undefined) throw new TypeError("TENANT_STAFF_NOW_REQUIRED"); const value = context.now; if (typeof value !== "string" || !Number.isFinite(Date.parse(value)) || new Date(Date.parse(value)).toISOString() !== value) throw new TypeError("INVALID_NOW"); return value; }
function scope(tenantId, actor) { text(tenantId, "tenant_id"); text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id"); if (tenantId !== actor.tenantId) throw new Error("TENANT_SCOPE_MISMATCH"); }
function isOwner(actor) { return actor?.role === "tenant_owner"; }
function canManageStaff(actor) { return OWNER_ADMIN.has(actor?.role); }
function requireOwner(actor) { if (!isOwner(actor)) throw new Error("TENANT_OWNER_REQUIRED"); }

/**
 * Pure tenant staff membership and permission contract. The API must derive
 * actor/target tenant identity from trusted authentication and commit membership,
 * tenant owner-count and audit changes transactionally. Browser role flags are
 * never authorization evidence.
 */
export function createTenantStaffInvite(tenant, command, actor, context = {}) {
  tenant = snapshotPlainDataRecord(tenant, "tenant");
  command = snapshotPlainDataRecord(command, "tenant_staff_command");
  actor = snapshotPlainDataRecord(actor, "tenant_staff_actor");
  context = snapshotPlainDataRecord(context, "tenant_staff_context");
  text(tenant.id, "tenant_id"); scope(tenant.id, actor);
  if (!canManageStaff(actor)) throw new Error("STAFF_INVITE_NOT_ALLOWED");
  text(command?.membershipId, "membership_id"); text(command?.userId, "user_id");
  if (command.userId === actor.id) throw new Error("STAFF_SELF_INVITE_NOT_ALLOWED");
  if (!ROLES.has(command.role)) throw new Error("TENANT_STAFF_ROLE_NOT_ALLOWED");
  if (actor.role === "tenant_admin" && OWNER_ADMIN.has(command.role)) throw new Error("TENANT_ADMIN_CANNOT_GRANT_ADMIN");
  if (command.role === "tenant_owner") throw new Error("OWNER_TRANSFER_REQUIRES_DEDICATED_FLOW");
  if (context.inviteeTenantId !== tenant.id || context.inviteeEligible !== true) throw new Error("INVITEE_NOT_ELIGIBLE");
  if (context.membershipAlreadyExists === true) throw new Error("TENANT_STAFF_MEMBERSHIP_EXISTS");
  if (PRIVILEGED.has(command.role) && context.inviteeMfaEnabled !== true) throw new Error("STAFF_MFA_REQUIRED");
  audit(context);
  const createdAt = now(context);
  const expiresAt = command.expiresAt;
  if (!Number.isFinite(Date.parse(expiresAt)) || Date.parse(expiresAt) <= Date.parse(createdAt)) throw new Error("INVALID_INVITATION_EXPIRY");
  return { id: command.membershipId, tenantId: tenant.id, userId: command.userId, role: command.role,
    status: "invited", invitedBy: actor.id, invitedAt: createdAt, expiresAt,
    updatedAt: createdAt, lastAuditEventId: context.auditEventId };
}
export function transitionTenantStaffMembership(record, command, actor, context = {}) {
  record = snapshotPlainDataRecord(record, "tenant_staff_membership");
  command = snapshotPlainDataRecord(command, "tenant_staff_command");
  actor = snapshotPlainDataRecord(actor, "tenant_staff_actor");
  context = snapshotPlainDataRecord(context, "tenant_staff_context");
  for (const key of ["id", "tenantId", "userId", "role", "status"]) text(record[key], key);
  if (!ROLES.has(record.role)) throw new Error("INVALID_TENANT_STAFF_ROLE");
  scope(record.tenantId, actor); audit(context);
  const timestamp = now(context);
  const next = { ...record, updatedAt: timestamp, lastAuditEventId: context.auditEventId };
  switch (command?.type) {
    case "accept":
      if (record.status !== "invited" || actor.id !== record.userId) throw new Error("STAFF_INVITEE_REQUIRED");
      if (Date.parse(record.expiresAt) <= Date.parse(timestamp)) throw new Error("STAFF_INVITATION_EXPIRED");
      if (context.explicitConsent !== true) throw new Error("STAFF_CONSENT_REQUIRED");
      if (PRIVILEGED.has(record.role) && context.mfaEnabled !== true) throw new Error("STAFF_MFA_REQUIRED");
      next.status = "active"; next.acceptedAt = timestamp; break;
    case "decline":
      if (record.status !== "invited" || actor.id !== record.userId) throw new Error("STAFF_INVITEE_REQUIRED");
      next.status = "declined"; next.declinedAt = timestamp; break;
    case "change-role":
      requireOwner(actor);
      if (record.status !== "active") throw new Error("STAFF_MEMBERSHIP_NOT_ACTIVE");
      if (actor.id === record.userId) throw new Error("STAFF_SELF_ROLE_CHANGE_NOT_ALLOWED");
      if (!ROLES.has(command.role) || command.role === "tenant_owner") throw new Error("TENANT_STAFF_ROLE_NOT_ALLOWED");
      if (PRIVILEGED.has(command.role) && context.targetMfaEnabled !== true) throw new Error("STAFF_MFA_REQUIRED");
      next.previousRole = record.role; next.role = command.role; next.roleChangedAt = timestamp; next.roleChangedBy = actor.id; break;
    case "suspend":
      if (!canManageStaff(actor)) throw new Error("STAFF_SUSPEND_NOT_ALLOWED");
      if (record.status !== "active" || actor.id === record.userId) throw new Error("STAFF_SUSPEND_NOT_ALLOWED");
      if (actor.role === "tenant_admin" && OWNER_ADMIN.has(record.role)) throw new Error("TENANT_ADMIN_CANNOT_SUSPEND_ADMIN");
      if (record.role === "tenant_owner" && (!Number.isInteger(context.activeOwnerCount) || context.activeOwnerCount < 2)) throw new Error("LAST_TENANT_OWNER_PROTECTED");
      text(command.reasonCode, "reason_code");
      next.status = "suspended"; next.suspension = { reasonCode: command.reasonCode, actorId: actor.id, at: timestamp }; break;
    case "reinstate":
      if (!canManageStaff(actor)) throw new Error("STAFF_REINSTATE_NOT_ALLOWED");
      if (record.status !== "suspended") throw new Error("STAFF_MEMBERSHIP_NOT_SUSPENDED");
      if (actor.role === "tenant_admin" && OWNER_ADMIN.has(record.role)) throw new Error("TENANT_ADMIN_CANNOT_REINSTATE_ADMIN");
      next.status = "active"; next.reinstatedAt = timestamp; next.reinstatedBy = actor.id; break;
    case "revoke":
      if (!canManageStaff(actor)) throw new Error("STAFF_REVOKE_NOT_ALLOWED");
      if (!["invited", "active", "suspended"].includes(record.status) || actor.id === record.userId) throw new Error("STAFF_REVOKE_NOT_ALLOWED");
      if (actor.role === "tenant_admin" && OWNER_ADMIN.has(record.role)) throw new Error("TENANT_ADMIN_CANNOT_REVOKE_ADMIN");
      if (record.role === "tenant_owner" && (!Number.isInteger(context.activeOwnerCount) || context.activeOwnerCount < 2)) throw new Error("LAST_TENANT_OWNER_PROTECTED");
      text(command.reasonCode, "reason_code");
      next.status = "revoked"; next.revocation = { reasonCode: command.reasonCode, actorId: actor.id, at: timestamp }; break;
    default: throw new Error("UNKNOWN_TENANT_STAFF_COMMAND");
  }
  return next;
}
export function hasTenantPermission(membership, permission) {
  try { assertPlainDataRecord(membership, "tenant_staff_membership"); } catch { return false; }
  if (membership.status !== "active" || !ROLES.has(membership.role) || typeof permission !== "string") return false;
  return PERMISSIONS[membership.role].has(permission);
}
