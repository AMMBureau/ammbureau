import test from "node:test";
import assert from "node:assert/strict";
import { requestMemberMediaUpload, completeMemberMediaScan, authorizeMediaAttachment, tombstoneMemberMedia } from "./memberMediaLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const system = { id: "worker-1", tenantId: "tenant-1", role: "system" };
const command = { assetId: "asset-1", conversationId: "conversation-1", mimeType: "image/jpeg", byteSize: 1024, checksum: "sha256:abc", storageRef: "opaque-object-ref" };
const upload = (extra = {}) => requestMemberMediaUpload(command, member, { ...context, maxBytes: 5000, conversationActive: true, actorIsParticipant: true, signedUploadVerified: true, blockExists: false, consentActive: true, ...extra });
const conversation = { id: "conversation-1", tenantId: "tenant-1", status: "active", participantIds: ["member-1", "member-2"] };
test("upload requires member identity, active conversation, consent and bounded policy", () => {
  assert.equal(upload().status, "pending_scan");
  assert.throws(() => upload({ signedUploadVerified: false }), /SIGNED_UPLOAD_NOT_VERIFIED/);
  assert.throws(() => upload({ consentActive: false }), /MEDIA_SHARING_NOT_ALLOWED/);
  assert.throws(() => upload({ maxBytes: 100 }), /MEDIA_SIZE_LIMIT_EXCEEDED/);
  assert.throws(() => upload({ conversationActive: false }), /ACTIVE_CONVERSATION_REQUIRED/);
});
test("media is quarantined unless malware, MIME and checksum scans all pass", () => {
  const pending = upload();
  const ready = completeMemberMediaScan(pending, { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, system, { ...context, scanCompleted: true });
  assert.equal(ready.status, "ready");
  const quarantined = completeMemberMediaScan(pending, { scannerVersion: "scanner-1", malwareDetected: true, mimeVerified: true, checksumVerified: true }, system, { ...context, scanCompleted: true });
  assert.equal(quarantined.status, "quarantined");
  assert.throws(() => completeMemberMediaScan(pending, { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, system, { ...context, scanCompleted: false }), /MEDIA_SCAN_INCOMPLETE/);
});
test("only owner can attach ready media to its active tenant conversation", () => {
  const ready = completeMemberMediaScan(upload(), { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, system, { ...context, scanCompleted: true });
  assert.equal(authorizeMediaAttachment(ready, conversation, member, { ...context, blockExists: false, consentActive: true }).assetId, "asset-1");
  assert.throws(() => authorizeMediaAttachment({ ...ready, status: "quarantined" }, conversation, member, { ...context, blockExists: false, consentActive: true }), /MEDIA_NOT_READY/);
  assert.throws(() => authorizeMediaAttachment(ready, conversation, { ...member, id: "member-2" }, { ...context, blockExists: false, consentActive: true }), /MEDIA_OWNER_REQUIRED/);
});
test("media tombstone requires role, resolved retention, no legal hold and backup plan", () => {
  const ready = completeMemberMediaScan(upload(), { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, system, { ...context, scanCompleted: true });
  assert.throws(() => tombstoneMemberMedia(ready, system, { ...context, legalHoldActive: true, retentionResolved: true, backupDeletionPlanVerified: true }), /MEDIA_LEGAL_HOLD_ACTIVE/);
  assert.throws(() => tombstoneMemberMedia(ready, system, { ...context, legalHoldActive: false, retentionResolved: false, backupDeletionPlanVerified: true }), /MEDIA_ERASURE_GATES_INCOMPLETE/);
  assert.equal(tombstoneMemberMedia(ready, system, { ...context, legalHoldActive: false, retentionResolved: true, backupDeletionPlanVerified: true }).status, "tombstoned");
});
