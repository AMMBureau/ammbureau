import test from "node:test";
import assert from "node:assert/strict";
import { openPrivateConversation, appendPrivateMessage, transitionPrivateMessage } from "./privateMessagingLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const alice = { id: "member-a", tenantId: "tenant-1", role: "member" };
const bob = { id: "member-b", tenantId: "tenant-1", role: "member" };
const introduction = () => ({ id: "intro-1", tenantId: "tenant-1", requesterId: "member-a", recipientId: "member-b", status: "accepted" });
const open = (extra = {}) => openPrivateConversation(introduction(), { conversationId: "conversation-1" }, alice, { ...context, bothMembersConsentToMessaging: true, blockExists: false, ...extra });
test("conversation opens only for accepted same-tenant introduction with mutual consent and no block", () => {
  const conversation = open();
  assert.equal(conversation.status, "active");
  assert.deepEqual(conversation.participantIds, ["member-a", "member-b"]);
  assert.throws(() => open({ bothMembersConsentToMessaging: false }), /MESSAGING_CONSENT_REQUIRED/);
  assert.throws(() => open({ blockExists: true }), /BLOCK_CHECK_NOT_CLEAR/);
  assert.throws(() => openPrivateConversation({ ...introduction(), status: "pending" }, { conversationId: "c2" }, alice, { ...context, bothMembersConsentToMessaging: true, blockExists: false }), /INTRODUCTION_NOT_ACCEPTED/);
});
test("message append requires participant, tenant, mutual consent, clear block and rate limit", () => {
  const conversation = open();
  const command = { messageId: "message-1", contentRef: "opaque-content-ref", idempotencyKey: "idem-1" };
  const msg = appendPrivateMessage(conversation, command, alice, { ...context, blockExists: false, senderConsentActive: true, recipientConsentActive: true, rateLimitPassed: true });
  assert.equal(msg.status, "queued");
  assert.equal(msg.recipientId, "member-b");
  assert.equal("body" in msg, false);
  assert.throws(() => appendPrivateMessage(conversation, command, alice, { ...context, blockExists: false, senderConsentActive: true, recipientConsentActive: false, rateLimitPassed: true }), /MESSAGING_CONSENT_REQUIRED/);
  assert.throws(() => appendPrivateMessage(conversation, command, { ...alice, tenantId: "tenant-2" }, { ...context, blockExists: false, senderConsentActive: true, recipientConsentActive: true, rateLimitPassed: true }), /TENANT_SCOPE_MISMATCH/);
  assert.throws(() => appendPrivateMessage(conversation, command, alice, { ...context, blockExists: false, senderConsentActive: true, recipientConsentActive: true, rateLimitPassed: false }), /MESSAGE_RATE_LIMITED/);
});
test("delivery, recipient read and party/staff redaction are explicit transitions", () => {
  const conversation = open();
  const queued = appendPrivateMessage(conversation, { messageId: "message-1", contentRef: "opaque-ref", idempotencyKey: "idem-1" }, alice, { ...context, blockExists: false, senderConsentActive: true, recipientConsentActive: true, rateLimitPassed: true });
  const delivered = transitionPrivateMessage(queued, { type: "delivered", providerReceiptId: "receipt-1" }, { id: "worker", tenantId: "tenant-1", role: "system" }, context);
  const read = transitionPrivateMessage(delivered, { type: "read" }, bob, context);
  assert.equal(read.status, "read");
  assert.throws(() => transitionPrivateMessage(delivered, { type: "read" }, alice, context), /MESSAGE_READ_NOT_ALLOWED/);
  const redacted = transitionPrivateMessage(read, { type: "redact", reasonCode: "USER_REQUEST" }, alice, context);
  assert.equal(redacted.status, "redacted");
  assert.throws(() => transitionPrivateMessage(redacted, { type: "redact", reasonCode: "REPLACEMENT_REASON" }, alice, context), /MESSAGE_ALREADY_REDACTED/);
  assert.equal(redacted.redaction.reasonCode, "USER_REQUEST", "redaction evidence cannot be overwritten by a later command");
  assert.throws(() => transitionPrivateMessage(read, { type: "redact", reasonCode: "OTHER" }, { id: "outsider", tenantId: "tenant-1", role: "member" }, context), /MESSAGE_REDACTION_NOT_ALLOWED/);
});

test("rejects inherited/accessor-backed lifecycle inputs without executing getters", () => {
  let getterCalls = 0;
  const accessorCommand = Object.defineProperty({}, "conversationId", { enumerable: true, get() { getterCalls += 1; return "conversation-1"; } });
  assert.throws(() => openPrivateConversation(introduction(), accessorCommand, alice, { ...context, bothMembersConsentToMessaging: true, blockExists: false }), /ACCESSOR_COMMAND_REJECTED/);
  assert.equal(getterCalls, 0);
  const inheritedActor = Object.create(alice);
  assert.throws(() => openPrivateConversation(introduction(), { conversationId: "conversation-1" }, inheritedActor, context), /INVALID_ACTOR_RECORD/);
  const conversation = { ...open(), participantIds: ["member-a", , "member-b"] };
  assert.throws(() => appendPrivateMessage(conversation, { messageId: "m1", contentRef: "ref", idempotencyKey: "idem-0001" }, alice, { ...context, blockExists: false, senderConsentActive: true, recipientConsentActive: true, rateLimitPassed: true }), /INVALID_PARTICIPANT_IDS/);
});


test("private messaging rejects noncanonical UTC timestamps at conversation, message and transition boundaries", () => {
  const invalid = ["2026-02-30T12:00:00.000Z", "2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "2026-12-20", "December 20, 2026"];
  for (const value of invalid) {
    assert.throws(() => openPrivateConversation(introduction(), { conversationId: "c-bad" }, alice, { ...context, now: value, bothMembersConsentToMessaging: true, blockExists: false }), /INVALID_NOW/);
    const conversation = open();
    assert.throws(() => appendPrivateMessage(conversation, { messageId: "m-bad", contentRef: "ref", idempotencyKey: "idem-bad" }, alice, { ...context, now: value, blockExists: false, senderConsentActive: true, recipientConsentActive: true, rateLimitPassed: true }), /INVALID_NOW/);
    const message = { id: "m1", tenantId: "tenant-1", senderId: "member-a", recipientId: "member-b", status: "queued" };
    assert.throws(() => transitionPrivateMessage(message, { type: "delivered", providerReceiptId: "r1" }, { id: "worker", tenantId: "tenant-1", role: "system" }, { ...context, now: value }), /INVALID_NOW/);
  }
});


test("message transitions require a fully identified same-tenant actor", () => {
  const message = { id: "m-actor", tenantId: "tenant-1", senderId: "member-a", recipientId: "member-b", status: "queued" };
  const command = { type: "delivered", providerReceiptId: "receipt-actor" };
  assert.throws(() => transitionPrivateMessage(message, command, { tenantId: "tenant-1", role: "system" }, context), /INVALID_ACTOR_ID/);
  assert.throws(() => transitionPrivateMessage(message, command, { id: "worker", role: "system" }, context), /INVALID_ACTOR_TENANT_ID/);
  assert.throws(() => transitionPrivateMessage(message, command, { id: "worker", tenantId: "tenant-2", role: "system" }, context), /TENANT_SCOPE_MISMATCH/);
});


test("private messaging requires explicit caller time at every lifecycle boundary", () => {
  assert.throws(() => openPrivateConversation(introduction(), { conversationId: "c-no-clock" }, alice, { auditEventId: "audit-1", bothMembersConsentToMessaging: true, blockExists: false }), /MESSAGE_NOW_REQUIRED/);
  const conversation = open();
  assert.throws(() => appendPrivateMessage(conversation, { messageId: "m-no-clock", contentRef: "ref", idempotencyKey: "idem-no-clock" }, alice, { auditEventId: "audit-1", blockExists: false, senderConsentActive: true, recipientConsentActive: true, rateLimitPassed: true }), /MESSAGE_NOW_REQUIRED/);
  const message = { id: "m-transition-no-clock", tenantId: "tenant-1", senderId: "member-a", recipientId: "member-b", status: "queued" };
  assert.throws(() => transitionPrivateMessage(message, { type: "delivered", providerReceiptId: "receipt-1" }, { id: "worker", tenantId: "tenant-1", role: "system" }, { auditEventId: "audit-1" }), /MESSAGE_NOW_REQUIRED/);
});


test("message append rejects duplicate or malformed persisted participant identities", () => {
  const valid = open();
  const command = { messageId: "message-invalid-participants", contentRef: "opaque-ref", idempotencyKey: "idem-invalid-participants" };
  const ctx = { ...context, blockExists: false, senderConsentActive: true, recipientConsentActive: true, rateLimitPassed: true };
  for (const participantIds of [
    ["member-a", "member-a"],
    ["member-a", ""],
    ["member-a", "   "],
    ["member-a", 42],
  ]) {
    assert.throws(
      () => appendPrivateMessage({ ...valid, participantIds }, command, alice, ctx),
      /INVALID_(?:CONVERSATION_PARTICIPANTS|PARTICIPANT_ID)/,
    );
  }
});
