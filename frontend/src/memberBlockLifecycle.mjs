function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }

/**
 * Block records are private safety controls. The service must derive identity
 * and tenant bindings from authenticated records, enforce blocks across every
 * discovery/introduction/message/media path, and never disclose the block list
 * to the blocked party. Cross-tenant blocks require a trusted platform identity
 * binding when cross-tenant interaction is enabled.
 */
export function createMemberBlock(command, actor, context = {}) {
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id");
  if (actor.role !== "member" || context.actorStatus !== "active") throw new Error("ACTIVE_MEMBER_REQUIRED");
  text(command?.blockId, "block_id"); text(command?.targetMemberId, "target_member_id");
  text(context.targetTenantId, "target_tenant_id");
  if (actor.id === command.targetMemberId && actor.tenantId === context.targetTenantId) throw new Error("SELF_BLOCK_NOT_ALLOWED");
  if (context.targetMemberActive !== true || context.targetIdentityVerified !== true) throw new Error("BLOCK_TARGET_NOT_VERIFIED");
  if (actor.tenantId !== context.targetTenantId && context.crossTenantInteractionEnabled !== true) throw new Error("CROSS_TENANT_BLOCK_NOT_ALLOWED");
  if (context.blockAlreadyExists === true) throw new Error("BLOCK_ALREADY_EXISTS");
  audit(context);
  const now = context.now ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(now))) throw new TypeError("INVALID_NOW");
  return { id: command.blockId, blockerId: actor.id, blockerTenantId: actor.tenantId,
    blockedId: command.targetMemberId, blockedTenantId: context.targetTenantId,
    status: "active", createdAt: now, lastAuditEventId: context.auditEventId };
}
export function revokeMemberBlock(record, actor, context = {}) {
  if (!record || typeof record !== "object" || Array.isArray(record)) throw new TypeError("INVALID_MEMBER_BLOCK");
  for (const key of ["id", "blockerId", "blockerTenantId", "blockedId", "blockedTenantId", "status"]) text(record[key], key);
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id");
  if (actor.id !== record.blockerId || actor.tenantId !== record.blockerTenantId || actor.role !== "member") throw new Error("BLOCK_OWNER_REQUIRED");
  if (record.status !== "active") throw new Error("BLOCK_NOT_ACTIVE");
  audit(context);
  const now = context.now ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(now))) throw new TypeError("INVALID_NOW");
  return { ...record, status: "revoked", revokedAt: now, lastAuditEventId: context.auditEventId };
}
/** Returns only a boolean; never return block records or identify who blocked whom. */
export function isMemberPairBlocked(viewerId, candidateId, blockRecords = []) {
  if (typeof viewerId !== "string" || typeof candidateId !== "string" || !Array.isArray(blockRecords)) return true;
  return blockRecords.some((record) => record?.status === "active" &&
    ((record.blockerId === viewerId && record.blockedId === candidateId) ||
     (record.blockerId === candidateId && record.blockedId === viewerId)));
}
