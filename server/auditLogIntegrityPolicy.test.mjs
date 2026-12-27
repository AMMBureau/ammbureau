import test from "node:test";
import assert from "node:assert/strict";
import { assertAuditLogMutationForbidden, assertAuditLogSaveAllowed } from "./auditLogIntegrityPolicy.mjs";

test("allows creation of a new audit event",()=>{
 assert.equal(assertAuditLogSaveAllowed(true),true);
});
test("rejects saving changes to an existing audit event",()=>{
 assert.throws(()=>assertAuditLogSaveAllowed(false),/AUDIT_LOG_APPEND_ONLY_MUTATION_FORBIDDEN/);
});
test("rejects mutation and deletion operations",()=>{
 assert.throws(()=>assertAuditLogMutationForbidden(),/AUDIT_LOG_APPEND_ONLY_MUTATION_FORBIDDEN/);
});

test("accepts only the literal new-document state for audit event creation", () => {
  for (const isNew of [false, undefined, null, 0, 1, "true", {}, []]) {
    assert.throws(
      () => assertAuditLogSaveAllowed(isNew),
      /AUDIT_LOG_APPEND_ONLY_MUTATION_FORBIDDEN/,
    );
  }
  assert.equal(assertAuditLogSaveAllowed(true), true);
});

test("audit model blocks the legacy findOneAndRemove query deletion path", async () => {
 const { readFile } = await import("node:fs/promises");
 const source = await readFile(new URL("./models/AuditLog.ts", import.meta.url), "utf8");
 assert.match(source, /findOneAndRemove/);
});

test("audit model registers append-only middleware for every query mutation and deletion path", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/AuditLog.ts", import.meta.url), "utf8");
  for (const operation of [
    "update",
    "updateOne",
    "updateMany",
    "findOneAndUpdate",
    "replaceOne",
    "findOneAndReplace",
    "deleteOne",
    "deleteMany",
    "findOneAndDelete",
    "findOneAndRemove",
  ]) {
    assert.match(source, new RegExp(operation));
  }
  assert.match(source, /AuditLogSchema\.pre\('deleteOne',\s*\{\s*document:\s*true,\s*query:\s*false\s*\}/);
});

test("audit model blocks bulkWrite and bulkSave bypass paths", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/AuditLog.ts", import.meta.url), "utf8");
  assert.match(source, /AuditLogSchema\.static\('bulkWrite'/);
  assert.match(source, /AuditLogSchema\.static\('bulkSave'/);
  assert.match(source, /assertLifecycleBulkWriteForbidden\('AuditLog'\)/);
});

test("audit model marks every persisted event payload field immutable", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/AuditLog.ts", import.meta.url), "utf8");
  for (const field of ["actorId", "action", "targetType", "targetId", "metadata", "ip"]) {
    const fieldPattern = new RegExp(field + ":\\s*\\{[^}]*immutable:\\s*true");
    assert.match(source, fieldPattern, field + " must be immutable after creation");
  }
});
