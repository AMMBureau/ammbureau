import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const auditSource = await readFile(new URL("./models/AuditLog.ts", import.meta.url), "utf8");
const outboxSource = await readFile(new URL("./models/NotificationOutbox.ts", import.meta.url), "utf8");

test("AuditLog model installs tenant isolation and permits only new-document saves", () => {
  assert.match(auditSource, /AuditLogSchema\.plugin\(tenantIsolationPlugin\)/);
  assert.match(auditSource, /AuditLogSchema\.pre\(['"]save['"],\s*function\s*\(\)\s*\{\s*assertAuditLogSaveAllowed\(this\.isNew\)/);
  assert.match(auditSource, /assertAuditLogSaveAllowed\(this\.isNew\)/);
});

test("AuditLog model blocks every query mutation and deletion entry point", () => {
  for (const operation of [
    "update", "updateOne", "updateMany", "findOneAndUpdate",
    "replaceOne", "findOneAndReplace", "deleteOne", "deleteMany",
    "findOneAndDelete", "findOneAndRemove",
  ]) {
    assert.ok(auditSource.includes("'" + operation + "'"), "missing audit guard for " + operation);
  }
  assert.match(auditSource, /AuditLogSchema\.pre\('deleteOne',\s*\{\s*document:\s*true,\s*query:\s*false\s*\}/);
  assert.match(auditSource, /assertAuditLogMutationForbidden\(\)/);
});

test("AuditLog model blocks bulk mutation APIs and freezes event payload fields", () => {
  for (const method of ["bulkWrite", "bulkSave"]) {
    assert.match(auditSource, new RegExp("AuditLogSchema\\.static\\('" + method + "'"));
  }
  for (const field of ["actorId", "action", "targetType", "targetId", "metadata", "ip"]) {
    assert.match(auditSource, new RegExp(field + ":\\s*\\{[^}]*immutable:\\s*true"));
  }
});

test("NotificationOutbox model installs tenant isolation and persisted lifecycle validation", () => {
  assert.match(outboxSource, /NotificationOutboxSchema\.plugin\(tenantIsolationPlugin\)/);
  assert.match(outboxSource, /NotificationOutboxSchema\.pre\(['"]validate['"],\s*function/);
  assert.match(outboxSource, /assertNotificationOutboxLifecycle\(\{/);
});

test("NotificationOutbox model guards lifecycle query updates and replacements", () => {
  assert.match(outboxSource, /assertNoNotificationOutboxLifecycleQueryUpdate\(this\.getUpdate\(\)\)/);
  for (const operation of ["update", "updateOne", "updateMany", "findOneAndUpdate"]) {
    assert.ok(outboxSource.includes("'" + operation + "'"), "missing outbox update guard for " + operation);
  }
  for (const operation of ["replaceOne", "findOneAndReplace"]) {
    assert.ok(outboxSource.includes("'" + operation + "'"), "missing outbox replacement guard for " + operation);
  }
  assert.match(outboxSource, /NOTIFICATION_OUTBOX_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE/);
});

test("NotificationOutbox model blocks hard deletes and bulk lifecycle bypasses", () => {
  for (const operation of ["deleteOne", "deleteMany", "findOneAndDelete", "findOneAndRemove"]) {
    assert.ok(outboxSource.includes("'" + operation + "'"), "missing outbox delete guard for " + operation);
  }
  assert.match(outboxSource, /NotificationOutboxSchema\.pre\('deleteOne',\s*\{\s*document:\s*true,\s*query:\s*false\s*\}/);
  for (const method of ["bulkWrite", "bulkSave"]) {
    assert.match(outboxSource, new RegExp("NotificationOutboxSchema\\.static\\('" + method + "'"));
  }
  assert.match(outboxSource, /assertLifecycleBulkWriteForbidden\('NotificationOutbox'\)/);
});

test("NotificationOutbox preserves immutable recipient/idempotency identity and tenant-scoped indexes", () => {
  assert.match(outboxSource, /recipientAccountId:\s*\{[^}]*immutable:\s*true/);
  assert.match(outboxSource, /idempotencyKey:\s*\{[^}]*immutable:\s*true/);
  assert.match(outboxSource, /NotificationOutboxSchema\.index\(\{\s*tenantId:\s*1,\s*recipientAccountId:\s*1,\s*createdAt:\s*-1\s*\}\)/);
  assert.match(outboxSource, /NotificationOutboxSchema\.index\(\{\s*tenantId:\s*1,\s*idempotencyKey:\s*1\s*\},\s*\{\s*unique:\s*true\s*\}\)/);
  assert.match(outboxSource, /NotificationOutboxSchema\.index\(\{\s*tenantId:\s*1,\s*emailStatus:\s*1,\s*emailNextAttemptAt:\s*1\s*\}\)/);
});
