function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function actorScope(actor, tenantId) {
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id");
  if (actor.tenantId !== tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
}

/**
 * Member-controlled block lifecycle. This records identifiers and reason codes
 * only. The API must enforce block state in discovery, introductions, messaging,
 * media access, search and notification fanout on both sides of a relationship.
 */
export function createMemberBlock(command, actor, context = {}) {
  text(command?.id, "block_id"); text(command?.tenantId, "tenant_id");
  text(command?.blockedMemberId, "blocked_member_id");
  actorScope(actor, command.tenantId);
  if (actor.id === command.blockedMemberId) throw new Error("SELF_BLOCK_NOT_ALLOWED");
  if (context.blockedMemberTenantId !== command.tenantId) throw new Error("BLOCK_TARGET_TENANT_MISMATCH");
  if (context.activeBlockAlreadyExists === true) throw new Error("ACTIVE_BLOCK_ALREADY_EXISTS");
  audit(context);
  const createdAt = context.now ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(createdAt))) throw new TypeError("INVALID_NOW");
  return {
    id: command.id,
    tenantId: command.tenantId,
    blockerMemberId: actor.id,
    blockedMemberId: command.blockedMemberId,
    status: "active",
    reasonCode: command.reasonCode ?? "MEMBER_SAFETY_CHOICE",
    createdAt,
    lastAuditEventId: context.auditEventId,
  };
}

export function revokeMemberBlock(block, actor, context = {}) {
  if (!block || typeof block !== "object" || Array.isArray(block)) throw new TypeError("INVALID_BLOCK");
  for (const key of ["id", "tenantId", "blockerMemberId", "blockedMemberId", "status"]) text(block[key], key);
  actorScope(actor, block.tenantId);
  if (actor.id !== block.blockerMemberId) throw new Error("BLOCK_OWNER_REQUIRED");
  if (block.status !== "active") throw new Error("BLOCK_NOT_ACTIVE");
  text(commandReason(context), "reason_code");
  audit(context);
  const revokedAt = context.now ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(revokedAt))) throw new TypeError("INVALID_NOW");
  return { ...block, status: "revoked", revokedAt, revokeReasonCode: context.reasonCode, lastAuditEventId: context.auditEventId };
}
function commandReason(context) { return context?.reasonCode; }

export function areMembersBlocked(blocks, tenantId, memberA, memberB) {
  if (!Array.isArray(blocks) || ![tenantId, memberA, memberB].every((v) => typeof v === "string" && v.trim())) return false;
  return blocks.some((block) => block?.status === "active" && block.tenantId === tenantId &&
    ((block.blockerMemberId === memberA && block.blockedMemberId === memberB) ||
     (block.blockerMemberId === memberB && block.blockedMemberId === memberA)));
}
