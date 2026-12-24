import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const models=[
 ["AuditLog","AuditLogSchema"],
 ["NotificationOutbox","NotificationOutboxSchema"],
 ["DataRightsRequest","DataRightsRequestSchema"],
 ["ErasureLegalHold","ErasureLegalHoldSchema"],
 ["ErasurePlan","ErasurePlanSchema"],
 ["CrossBorderTransferAssessment","CrossBorderTransferAssessmentSchema"],
];
test("lifecycle models deny bulkWrite and bulkSave before model compilation",async()=>{
 for(const [model,schema] of models){
  const source=await readFile(new URL("../server/models/"+model+".ts",import.meta.url),"utf8");
  const compileAt=source.indexOf("mongoose.model('"+model+"'");
  assert.notEqual(compileAt,-1,model+" model compilation exists");
  for(const method of ["bulkWrite","bulkSave"]){
   const marker=schema+".static('"+method+"'";
   const at=source.indexOf(marker);
   assert.notEqual(at,-1,model+" "+method+" guard exists");
   assert.ok(at<compileAt,model+" "+method+" guard must precede model compilation");
  }
 }
});
