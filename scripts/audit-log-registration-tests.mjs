import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("AuditLog append-only middleware is registered before model compilation",async()=>{
 const source=await readFile(new URL("../server/models/AuditLog.ts",import.meta.url),"utf8");
 const modelAt=source.indexOf("export default mongoose.models.AuditLog || mongoose.model('AuditLog',AuditLogSchema);");
 assert.notEqual(modelAt,-1,"AuditLog model compilation exists");
 for(const marker of ["AuditLogSchema.pre('save'","for (const operation of ['update', 'updateOne'","AuditLogSchema.pre('deleteOne'"]) {
  const at=source.indexOf(marker);
  assert.notEqual(at,-1,marker+" exists");
  assert.ok(at<modelAt,marker+" must precede model compilation");
 }
});
