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
test("lifecycle models deny query and document deletion before model compilation",async()=>{
 for(const [model,schema] of models){
  const source=await readFile(new URL("../server/models/"+model+".ts",import.meta.url),"utf8");
  const compileAt=source.indexOf("mongoose.model('"+model+"'");
  assert.notEqual(compileAt,-1,model+" model compilation exists");
  for(const operation of ["deleteOne","deleteMany","findOneAndDelete"]){
   const marker=schema+".pre('"+operation+"'";
   const at=source.indexOf(marker);
   assert.notEqual(at,-1,model+" "+operation+" query guard exists");
   assert.ok(at<compileAt,model+" "+operation+" guard must precede model compilation");
  }
  const docMarker=schema+".pre('deleteOne', { document: true, query: false }";
  const docAt=source.indexOf(docMarker);
  assert.notEqual(docAt,-1,model+" document delete guard exists");
  assert.ok(docAt<compileAt,model+" document delete guard must precede model compilation");
 }
});
