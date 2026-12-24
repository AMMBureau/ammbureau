import test from "node:test";
import assert from "node:assert/strict";
import {assertLifecycleBulkWriteForbidden} from "./lifecycleBulkWritePolicy.mjs";
test("rejects bulk writes for lifecycle-protected models",()=>{
 for(const model of ["AuditLog","NotificationOutbox","DataRightsRequest","ErasureLegalHold","ErasurePlan","CrossBorderTransferAssessment"]){
  assert.throws(()=>assertLifecycleBulkWriteForbidden(model),new RegExp("LIFECYCLE_BULK_WRITE_FORBIDDEN:"+model));
 }
});
test("rejects missing lifecycle model identity",()=>{
 assert.throws(()=>assertLifecycleBulkWriteForbidden(""),/MODEL_INVALID/);
 assert.throws(()=>assertLifecycleBulkWriteForbidden(null),/MODEL_INVALID/);
});
