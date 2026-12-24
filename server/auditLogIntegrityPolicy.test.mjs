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
