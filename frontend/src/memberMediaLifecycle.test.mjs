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

test("rejects inherited and accessor-backed media inputs without invoking getters", () => {
  let getterCalls = 0;
  const accessorScan = Object.defineProperties({}, {
    scannerVersion: { enumerable: true, get() { getterCalls += 1; return "scanner-1"; } },
    malwareDetected: { enumerable: true, value: false },
    mimeVerified: { enumerable: true, value: true },
    checksumVerified: { enumerable: true, value: true },
  });
  assert.throws(() => completeMemberMediaScan(upload(), accessorScan, system, { ...context, scanCompleted: true }), /ACCESSOR_SCAN_REJECTED/);
  assert.equal(getterCalls, 0);
  const inheritedActor = Object.create(system);
  assert.throws(() => completeMemberMediaScan(upload(), { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, inheritedActor, { ...context, scanCompleted: true }), /INVALID_ACTOR_RECORD/);
  const ready = completeMemberMediaScan(upload(), { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, system, { ...context, scanCompleted: true });
  const sparseConversation = { ...conversation, participantIds: ["member-1", , "member-2"] };
  assert.throws(() => authorizeMediaAttachment(ready, sparseConversation, member, { ...context, blockExists: false, consentActive: true }), /INVALID_PARTICIPANT_IDS/);
});


test("media lifecycle requires canonical UTC timestamps for upload, scan, authorization and tombstone", () => {
  const invalid = ["2026-02-30T12:00:00.000Z", "2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "2026-12-20", "December 20, 2026"];
  for (const value of invalid) {
    assert.throws(() => requestMemberMediaUpload(command, member, { ...context, now: value, maxBytes: 5000, conversationActive: true, actorIsParticipant: true, signedUploadVerified: true, blockExists: false, consentActive: true }), /INVALID_NOW/);
    const pending = upload();
    assert.throws(() => completeMemberMediaScan(pending, { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, system, { ...context, now: value, scanCompleted: true }), /INVALID_NOW/);
    const ready = completeMemberMediaScan(pending, { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, system, { ...context, scanCompleted: true });
    assert.throws(() => authorizeMediaAttachment(ready, conversation, member, { ...context, now: value, blockExists: false, consentActive: true }), /INVALID_NOW/);
    assert.throws(() => tombstoneMemberMedia(ready, system, { ...context, now: value, legalHoldActive: false, retentionResolved: true, backupDeletionPlanVerified: true }), /INVALID_NOW/);
  }
});

test("media attachment requires a complete member identity and valid participant identities", () => {
  const ready = completeMemberMediaScan(upload(), { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, system, { ...context, scanCompleted: true });
  assert.throws(() => authorizeMediaAttachment(ready, conversation, { tenantId: "tenant-1", role: "member" }, { ...context, blockExists: false, consentActive: true }), /INVALID_ACTOR_ID/);
  assert.throws(() => authorizeMediaAttachment(ready, conversation, { ...member, role: "support-agent" }, { ...context, blockExists: false, consentActive: true }), /MEMBER_ROLE_REQUIRED/);
  assert.throws(() => authorizeMediaAttachment(ready, { ...conversation, participantIds: ["member-1", ""] }, member, { ...context, blockExists: false, consentActive: true }), /INVALID_PARTICIPANT_ID/);
  assert.throws(() => authorizeMediaAttachment({ ...ready, ownerId: undefined }, conversation, member, { ...context, blockExists: false, consentActive: true }), /INVALID_OWNERID/);
});

test("media tombstone requires persisted asset and actor tenant identities", () => {
  const ready = completeMemberMediaScan(upload(), { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, system, { ...context, scanCompleted: true });
  assert.throws(() => tombstoneMemberMedia({ ...ready, tenantId: undefined }, system, { ...context, legalHoldActive: false, retentionResolved: true, backupDeletionPlanVerified: true }), /INVALID_ASSET_TENANT_ID/);
  assert.throws(() => tombstoneMemberMedia(ready, { id: "worker", role: "system" }, { ...context, legalHoldActive: false, retentionResolved: true, backupDeletionPlanVerified: true }), /INVALID_ACTOR_TENANT_ID/);
});


test("media lifecycle requires explicit caller time at every operation", () => {
  assert.throws(() => requestMemberMediaUpload(command, member, { auditEventId: "audit-1", maxBytes: 5000, conversationActive: true, actorIsParticipant: true, signedUploadVerified: true, blockExists: false, consentActive: true }), /MEDIA_NOW_REQUIRED/);
  const pending = upload();
  assert.throws(() => completeMemberMediaScan(pending, { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, system, { auditEventId: "audit-1", scanCompleted: true }), /MEDIA_NOW_REQUIRED/);
  const ready = completeMemberMediaScan(pending, { scannerVersion: "scanner-1", malwareDetected: false, mimeVerified: true, checksumVerified: true }, system, contextWithScan());
  assert.throws(() => authorizeMediaAttachment(ready, conversation, member, { auditEventId: "audit-1", blockExists: false, consentActive: true }), /MEDIA_NOW_REQUIRED/);
  assert.throws(() => tombstoneMemberMedia(ready, system, { auditEventId: "audit-1", legalHoldActive: false, retentionResolved: true, backupDeletionPlanVerified: true }), /MEDIA_NOW_REQUIRED/);
});
function contextWithScan() { return { ...context, scanCompleted: true }; }
