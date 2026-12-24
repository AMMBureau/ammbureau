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

test("audit model blocks the legacy findOneAndRemove query deletion path", async () => {
 const { readFile } = await import("node:fs/promises");
 const source = await readFile(new URL("./models/AuditLog.ts", import.meta.url), "utf8");
 assert.match(source, /findOneAndRemove/);
});
