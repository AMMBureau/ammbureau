import { snapshotPlainDataRecord, assertDenseDataArray } from "./plainDataContract.mjs";
const MEDIA_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function canonicalTimestamp(value, field = "now") {
  if (typeof value !== "string") throw new TypeError(`INVALID_${field.toUpperCase()}`);
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) throw new TypeError(`INVALID_${field.toUpperCase()}`);
  return value;
}

/**
 * Pure media asset lifecycle. Signed upload URLs, object storage, malware scanning,
 * content moderation, authorization, encryption, retention and physical deletion
 * must be implemented by trusted server/provider services.
 */
export function requestMemberMediaUpload(command, actor, context = {}) {
  command = snapshotPlainDataRecord(command, "command");
  actor = snapshotPlainDataRecord(actor, "actor");
  context = snapshotPlainDataRecord(context, "context");
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id");
  if (actor.role !== "member") throw new Error("MEMBER_ROLE_REQUIRED");
  text(command?.assetId, "asset_id"); text(command?.conversationId, "conversation_id");
  text(command?.mimeType, "mime_type"); text(command?.checksum, "checksum");
  text(command?.storageRef, "storage_ref");
  if (!MEDIA_TYPES.has(command.mimeType)) throw new Error("MEDIA_TYPE_NOT_ALLOWED");
  if (!Number.isSafeInteger(command.byteSize) || command.byteSize < 1) throw new Error("INVALID_MEDIA_SIZE");
  if (!Number.isSafeInteger(context.maxBytes) || context.maxBytes < 1 || command.byteSize > context.maxBytes) throw new Error("MEDIA_SIZE_LIMIT_EXCEEDED");
  if (context.conversationActive !== true || context.actorIsParticipant !== true) throw new Error("ACTIVE_CONVERSATION_REQUIRED");
  if (context.signedUploadVerified !== true) throw new Error("SIGNED_UPLOAD_NOT_VERIFIED");
  if (context.blockExists !== false || context.consentActive !== true) throw new Error("MEDIA_SHARING_NOT_ALLOWED");
  audit(context);
  if (context.now === undefined) throw new TypeError("MEDIA_NOW_REQUIRED");
  const now = context.now;
  canonicalTimestamp(now);
  return {
    id: command.assetId, tenantId: actor.tenantId, ownerId: actor.id,
    conversationId: command.conversationId, mimeType: command.mimeType,
    byteSize: command.byteSize, checksum: command.checksum, storageRef: command.storageRef,
    status: "pending_scan", createdAt: now, lastAuditEventId: context.auditEventId,
  };
}

export function completeMemberMediaScan(asset, scan, actor, context = {}) {
  asset = snapshotPlainDataRecord(asset, "asset");
  scan = snapshotPlainDataRecord(scan, "scan");
  actor = snapshotPlainDataRecord(actor, "actor");
  context = snapshotPlainDataRecord(context, "context");
  if (!asset || typeof asset !== "object" || Array.isArray(asset)) throw new TypeError("INVALID_MEDIA_ASSET");
  for (const key of ["id", "tenantId", "ownerId", "status", "mimeType", "checksum"]) text(asset[key], key);
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id");
  if (actor.role !== "system" || actor.tenantId !== asset.tenantId) throw new Error("SYSTEM_ACTOR_REQUIRED");
  if (asset.status !== "pending_scan") throw new Error("MEDIA_SCAN_NOT_PENDING");
  if (context.scanCompleted !== true) throw new Error("MEDIA_SCAN_INCOMPLETE");
  text(scan?.scannerVersion, "scanner_version");
  if (typeof scan.malwareDetected !== "boolean" || typeof scan.mimeVerified !== "boolean" || typeof scan.checksumVerified !== "boolean") throw new Error("INVALID_SCAN_RESULT");
  audit(context);
  if (context.now === undefined) throw new TypeError("MEDIA_NOW_REQUIRED");
  const now = context.now;
  canonicalTimestamp(now);
  const next = { ...asset, scannedAt: now, scannerVersion: scan.scannerVersion, lastAuditEventId: context.auditEventId };
  if (scan.malwareDetected || !scan.mimeVerified || !scan.checksumVerified) {
    next.status = "quarantined";
    next.quarantineReason = scan.malwareDetected ? "MALWARE_DETECTED" : "CONTENT_INTEGRITY_FAILED";
    return next;
  }
  next.status = "ready";
  return next;
}

export function authorizeMediaAttachment(asset, conversation, actor, context = {}) {
  asset = snapshotPlainDataRecord(asset, "asset");
  conversation = snapshotPlainDataRecord(conversation, "conversation");
  actor = snapshotPlainDataRecord(actor, "actor");
  context = snapshotPlainDataRecord(context, "context");
  assertDenseDataArray(conversation.participantIds, "participant_ids");
  if (!asset || !conversation || typeof asset !== "object" || typeof conversation !== "object") throw new TypeError("INVALID_MEDIA_ATTACHMENT");
  for (const key of ["id", "tenantId", "ownerId", "conversationId", "status"]) text(asset[key], key);
  for (const key of ["id", "tenantId", "status"]) text(conversation[key], key);
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id"); text(actor?.role, "actor_role");
  if (actor.role !== "member") throw new Error("MEMBER_ROLE_REQUIRED");
  for (const participantId of conversation.participantIds) text(participantId, "participant_id");
  if (asset.status !== "ready") throw new Error("MEDIA_NOT_READY");
  if (asset.tenantId !== conversation.tenantId || actor.tenantId !== conversation.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  if (conversation.status !== "active" || asset.conversationId !== conversation.id) throw new Error("MEDIA_CONVERSATION_MISMATCH");
  if (!conversation.participantIds.includes(actor.id) || asset.ownerId !== actor.id) throw new Error("MEDIA_OWNER_REQUIRED");
  if (context.blockExists !== false || context.consentActive !== true) throw new Error("MEDIA_SHARING_NOT_ALLOWED");
  audit(context);
  if (context.now === undefined) throw new TypeError("MEDIA_NOW_REQUIRED");
  const authorizedAt = canonicalTimestamp(context.now);
  return { assetId: asset.id, conversationId: conversation.id, tenantId: conversation.tenantId, ownerId: actor.id, authorizedAt, auditEventId: context.auditEventId };
}

export function tombstoneMemberMedia(asset, actor, context = {}) {
  asset = snapshotPlainDataRecord(asset, "asset");
  actor = snapshotPlainDataRecord(actor, "actor");
  context = snapshotPlainDataRecord(context, "context");
  if (!asset || typeof asset !== "object" || Array.isArray(asset)) throw new TypeError("INVALID_MEDIA_ASSET");
  text(asset.id, "asset_id"); text(asset.tenantId, "asset_tenant_id"); text(asset.status, "asset_status");
  text(actor?.id, "actor_id"); text(actor?.tenantId, "actor_tenant_id"); text(actor?.role, "actor_role");
  if (actor.role !== "system" && actor.role !== "privacy-admin") throw new Error("MEDIA_ERASURE_ROLE_REQUIRED");
  if (actor.tenantId !== asset.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  if (context.legalHoldActive !== false) throw new Error("MEDIA_LEGAL_HOLD_ACTIVE");
  if (context.retentionResolved !== true || context.backupDeletionPlanVerified !== true) throw new Error("MEDIA_ERASURE_GATES_INCOMPLETE");
  audit(context);
  if (context.now === undefined) throw new TypeError("MEDIA_NOW_REQUIRED");
  const now = context.now;
  canonicalTimestamp(now);
  return { ...asset, status: "tombstoned", tombstonedAt: now, tombstonedBy: actor.id, lastAuditEventId: context.auditEventId };
}
