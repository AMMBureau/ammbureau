import { snapshotPlainDataRecord } from "./plainDataContract.mjs";
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function isPlainRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
function ownDataValue(record, key) {
  if (!isPlainRecord(record)) throw new TypeError("INVALID_RECORD");
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) {
    throw new TypeError("INVALID_RECORD");
  }
  return descriptor.value;
}
function ownOptionalDataValue(record, key) {
  if (!isPlainRecord(record)) throw new TypeError("INVALID_RECORD");
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  if (!descriptor) return undefined;
  if (!Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError("INVALID_RECORD");
  return descriptor.value;
}
function audit(context) { text(ownDataValue(context, "auditEventId"), "audit_event_id"); }
function canonicalNow(context, code) {
  const value = ownOptionalDataValue(context, "now");
  if (value === undefined) throw new TypeError(code);
  if (typeof value !== "string") throw new TypeError("INVALID_NOW");
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) throw new TypeError("INVALID_NOW");
  return value;
}
function actorScope(actor, tenantId) {
  text(ownDataValue(actor, "id"), "actor_id");
  const actorTenantId = ownDataValue(actor, "tenantId");
  text(actorTenantId, "actor_tenant_id");
  if (actorTenantId !== tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
}

/**
 * Member-controlled block lifecycle. This records identifiers and reason codes
 * only. The API must enforce block state in discovery, introductions, messaging,
 * media access, search and notification fanout on both sides of a relationship.
 */
export function createMemberBlock(command, actor, context = {}) {
  command = snapshotPlainDataRecord(command, "block_command");
  actor = snapshotPlainDataRecord(actor, "block_actor");
  context = snapshotPlainDataRecord(context, "block_context");
  const id = ownDataValue(command, "id");
  const tenantId = ownDataValue(command, "tenantId");
  const blockedMemberId = ownDataValue(command, "blockedMemberId");
  const actorId = ownDataValue(actor, "id");
  text(id, "block_id"); text(tenantId, "tenant_id");
  text(blockedMemberId, "blocked_member_id");
  actorScope(actor, tenantId);
  if (actorId === blockedMemberId) throw new Error("SELF_BLOCK_NOT_ALLOWED");
  if (ownDataValue(context, "blockedMemberTenantId") !== tenantId) throw new Error("BLOCK_TARGET_TENANT_MISMATCH");
  if (ownOptionalDataValue(context, "activeBlockAlreadyExists") === true) throw new Error("ACTIVE_BLOCK_ALREADY_EXISTS");
  audit(context);
  const createdAt = canonicalNow(context, "MEMBER_BLOCK_NOW_REQUIRED");
  const reasonCode = ownOptionalDataValue(command, "reasonCode");
  return {
    id,
    tenantId,
    blockerMemberId: actorId,
    blockedMemberId,
    status: "active",
    version: 0,
    reasonCode: reasonCode ?? "MEMBER_SAFETY_CHOICE",
    createdAt,
    lastAuditEventId: ownDataValue(context, "auditEventId"),
  };
}

export function revokeMemberBlock(block, actor, context = {}) {
  block = snapshotPlainDataRecord(block, "block");
  actor = snapshotPlainDataRecord(actor, "block_actor");
  context = snapshotPlainDataRecord(context, "block_context");
  const prototype = Object.getPrototypeOf(block);
  if (prototype !== Object.prototype && prototype !== null) throw new TypeError("INVALID_BLOCK");
  const keys = Reflect.ownKeys(block);
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(block, key);
    if (typeof key !== "string" || !descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) {
      throw new TypeError("INVALID_BLOCK");
    }
  }
  const values = Object.create(null);
  for (const key of ["id", "tenantId", "blockerMemberId", "blockedMemberId", "status"]) {
    const descriptor = Object.getOwnPropertyDescriptor(block, key);
    if (!descriptor || !Object.hasOwn(descriptor, "value")) throw new TypeError("INVALID_BLOCK");
    text(descriptor.value, key);
    values[key] = descriptor.value;
  }
  actorScope(actor, values.tenantId);
  if (actor.id !== values.blockerMemberId) throw new Error("BLOCK_OWNER_REQUIRED");
  if (values.status !== "active") throw new Error("BLOCK_NOT_ACTIVE");
  const currentVersion = ownOptionalDataValue(block, "version") ?? 0;
  if (!Number.isSafeInteger(currentVersion) || currentVersion < 0) throw new Error("INVALID_BLOCK_VERSION");
  const expectedVersion = ownOptionalDataValue(context, "expectedVersion");
  if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 0) throw new Error("EXPECTED_BLOCK_VERSION_REQUIRED");
  if (expectedVersion !== currentVersion) throw new Error("BLOCK_VERSION_CONFLICT");
  text(commandReason(context), "reason_code");
  audit(context);
  const revokedAt = canonicalNow(context, "MEMBER_BLOCK_NOW_REQUIRED");
  return { ...block, status: "revoked", version: currentVersion + 1, revokedAt, revokeReasonCode: context.reasonCode, lastAuditEventId: context.auditEventId };
}
function commandReason(context) { return context?.reasonCode; }

export function areMembersBlocked(blocks, tenantId, memberA, memberB) {
  // This helper is a deny gate: malformed or incomplete evidence must never
  // be interpreted as proof that no block exists.
  if (!Array.isArray(blocks) || ![tenantId, memberA, memberB].every((v) => typeof v === "string" && v.trim())) return true;
  if (Object.getPrototypeOf(blocks) !== Array.prototype) return true;
  const arrayKeys = Reflect.ownKeys(blocks);
  if (arrayKeys.some((key) => key !== "length" &&
      (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key)))) return true;
  for (let index = 0; index < blocks.length; index += 1) {
    const item = Object.getOwnPropertyDescriptor(blocks, String(index));
    if (!item || !Object.hasOwn(item, "value") || !item.enumerable) return true;
    const block = item.value;
    if (!block || typeof block !== "object" || Array.isArray(block)) return true;
    const prototype = Object.getPrototypeOf(block);
    if (prototype !== Object.prototype && prototype !== null) return true;
    const recordKeys = Reflect.ownKeys(block);
    if (recordKeys.some((key) => typeof key !== "string" ||
        !Object.getOwnPropertyDescriptor(block, key)?.enumerable ||
        !Object.hasOwn(Object.getOwnPropertyDescriptor(block, key), "value"))) return true;
    const values = Object.create(null);
    for (const field of ["status", "tenantId", "blockerMemberId", "blockedMemberId"]) {
      const descriptor = Object.getOwnPropertyDescriptor(block, field);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || typeof descriptor.value !== "string" || descriptor.value.trim() === "") return true;
      values[field] = descriptor.value;
    }
    // A tenant mismatch means the caller supplied records outside the
    // authenticated tenant scope. Never treat that evidence as clearance.
    if (values.tenantId !== tenantId) return true;
    // Only the two documented lifecycle states can establish a clear result.
    // Unknown/future states require an explicit policy update, not implicit clearance.
    if (values.status !== "active" && values.status !== "revoked") return true;
    if (values.status === "active" &&
      ((values.blockerMemberId === memberA && values.blockedMemberId === memberB) ||
       (values.blockerMemberId === memberB && values.blockedMemberId === memberA))) return true;
  }
  return false;
}
