import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
test("NotificationOutbox lifecycle middleware registers before model compilation",async()=>{
 const source=await readFile(new URL("../server/models/NotificationOutbox.ts",import.meta.url),"utf8");
 const modelAt=source.indexOf("export default mongoose.models.NotificationOutbox || mongoose.model('NotificationOutbox', NotificationOutboxSchema);");
 assert.notEqual(modelAt,-1);
 assert.match(source,/emailAttempts:\s*\{\s*type:\s*Number,\s*default:\s*0,\s*min:\s*0,\s*max:\s*100\s*\}/);
 for(const marker of ["NotificationOutboxSchema.pre('validate'","for (const operation of ['update', 'updateOne'","for (const operation of ['replaceOne'"]){
  const at=source.indexOf(marker);assert.notEqual(at,-1);assert.ok(at<modelAt,marker+" must precede model compilation");
 }
});
