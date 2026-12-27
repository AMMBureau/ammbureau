import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
test("ErasurePlan preview policy hooks register before model compilation",async()=>{
 const source=await readFile(new URL("../server/models/ErasurePlan.ts",import.meta.url),"utf8");
 const modelAt=source.indexOf("export default mongoose.models.ErasurePlan || mongoose.model('ErasurePlan', ErasurePlanSchema);");
 assert.notEqual(modelAt,-1);
 for(const marker of ["ErasurePlanSchema.pre('validate'","for (const operation of ['update', 'updateOne'","for (const operation of ['replaceOne'"]){const at=source.indexOf(marker);assert.notEqual(at,-1);assert.ok(at<modelAt,marker+" must precede model compilation");}
});
