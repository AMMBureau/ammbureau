import { assertPlainDataRecord, assertDenseDataArray } from "./plainDataContract.mjs";
function text(value, field) {
  if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`);
}
function audit(context) { text(context?.auditEventId, "audit_event_id"); }

/**
 * Pure private-messaging lifecycle contract. Authentication, participant lookup,
 * tenant derivation, block/consent reads, rate limiting, content scanning,
 * encrypted storage, durable delivery and transactional audit are server duties.
 * Audit events must reference opaque IDs only, never message bodies or attachments.
 */
export function openPrivateConversation(introduction, command, actor, context = {}) {
  assertPlainDataRecord(introduction, "introduction");
  assertPlainDataRecord(command, "command");
  assertPlainDataRecord(actor, "actor");
  assertPlainDataRecord(context, "context");
  if (!introduction || typeof introduction !== "object" || Array.isArray(introduction)) throw new TypeError("INVALID_INTRODUCTION");
  for (const key of ["id", "tenantId", "requesterId", "recipientId", "status"]) text(introduction[key], key);
  text(actor?.id, "actor_id");
  text(actor?.tenantId, "actor_tenant_id");
  if (actor.tenantId !== introduction.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  if (introduction.status !== "accepted") throw new Error("INTRODUCTION_NOT_ACCEPTED");
  if (![introduction.requesterId, introduction.recipientId].includes(actor.id)) throw new Error("INTRODUCTION_PARTY_REQUIRED");
  text(command?.conversationId, "conversation_id");
  if (context.bothMembersConsentToMessaging !== true) throw new Error("MESSAGING_CONSENT_REQUIRED");
  if (context.blockExists !== false) throw new Error("BLOCK_CHECK_NOT_CLEAR");
  audit(context);
  const participants = [...new Set([introduction.requesterId, introduction.recipientId])];
  if (participants.length !== 2) throw new Error("INVALID_CONVERSATION_PARTICIPANTS");
  return {
    id: command.conversationId,
    tenantId: introduction.tenantId,
    introductionId: introduction.id,
    participantIds: participants,
    status: "active",
    createdAt: context.now ?? new Date().toISOString(),
    createdBy: actor.id,
    lastAuditEventId: context.auditEventId,
  };
}

export function appendPrivateMessage(conversation, command, actor, context = {}) {
  assertPlainDataRecord(conversation, "conversation");
  assertPlainDataRecord(command, "command");
  assertPlainDataRecord(actor, "actor");
  assertPlainDataRecord(context, "context");
  if (!conversation || typeof conversation !== "object" || Array.isArray(conversation)) throw new TypeError("INVALID_CONVERSATION");
  for (const key of ["id", "tenantId", "status"]) text(conversation[key], key);
  assertDenseDataArray(conversation.participantIds, "participant_ids");
  if (conversation.participantIds.length !== 2) throw new Error("INVALID_CONVERSATION_PARTICIPANTS");
  text(actor?.id, "actor_id");
  text(actor?.tenantId, "actor_tenant_id");
  if (actor.tenantId !== conversation.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  if (conversation.status !== "active") throw new Error("CONVERSATION_NOT_ACTIVE");
  if (!conversation.participantIds.includes(actor.id)) throw new Error("CONVERSATION_PARTICIPANT_REQUIRED");
  const recipientId = conversation.participantIds.find((id) => id !== actor.id);
  if (context.blockExists !== false) throw new Error("BLOCK_CHECK_NOT_CLEAR");
  if (context.senderConsentActive !== true || context.recipientConsentActive !== true) throw new Error("MESSAGING_CONSENT_REQUIRED");
  if (context.rateLimitPassed !== true) throw new Error("MESSAGE_RATE_LIMITED");
  if (context.moderationHold === true) throw new Error("MESSAGE_MODERATION_HOLD");
  text(command?.messageId, "message_id");
  text(command?.contentRef, "content_ref");
  text(command?.idempotencyKey, "idempotency_key");
  audit(context);
  const createdAt = context.now ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(createdAt))) throw new TypeError("INVALID_NOW");
  return {
    id: command.messageId,
    tenantId: conversation.tenantId,
    conversationId: conversation.id,
    senderId: actor.id,
    recipientId,
    contentRef: command.contentRef,
    status: "queued",
    createdAt,
    idempotencyKey: command.idempotencyKey,
    lastAuditEventId: context.auditEventId,
  };
}

export function transitionPrivateMessage(message, command, actor, context = {}) {
  assertPlainDataRecord(message, "message");
  assertPlainDataRecord(command, "command");
  assertPlainDataRecord(actor, "actor");
  assertPlainDataRecord(context, "context");
  if (!message || typeof message !== "object" || Array.isArray(message)) throw new TypeError("INVALID_MESSAGE");
  for (const key of ["id", "tenantId", "senderId", "recipientId", "status"]) text(message[key], key);
  text(actor?.id, "actor_id");
  text(actor?.role, "actor_role");
  if (actor.tenantId !== message.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
  audit(context);
  const now = context.now ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(now))) throw new TypeError("INVALID_NOW");
  const next = { ...message, updatedAt: now, lastAuditEventId: context.auditEventId };
  switch (command?.type) {
    case "delivered":
      if (actor.role !== "system" || message.status !== "queued") throw new Error("MESSAGE_DELIVERY_NOT_ALLOWED");
      text(command.providerReceiptId, "provider_receipt_id");
      next.status = "delivered"; next.providerReceiptId = command.providerReceiptId; next.deliveredAt = now; break;
    case "read":
      if (actor.id !== message.recipientId || !["delivered", "read"].includes(message.status)) throw new Error("MESSAGE_READ_NOT_ALLOWED");
      next.status = "read"; next.readAt = now; break;
    case "redact":
      if (message.status === "redacted") throw new Error("MESSAGE_ALREADY_REDACTED");
      if (![message.senderId, message.recipientId].includes(actor.id) && !["safety-officer", "safety-admin"].includes(actor.role)) throw new Error("MESSAGE_REDACTION_NOT_ALLOWED");
      text(command.reasonCode, "reason_code");
      next.status = "redacted"; next.redaction = { actorId: actor.id, reasonCode: command.reasonCode, at: now };
      break;
    default: throw new Error("UNKNOWN_MESSAGE_COMMAND");
  }
  return next;
}
