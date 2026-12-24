import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const cases = [
  ["server/models/DataRightsRequest.ts", "DataRightsRequestSchema", "assertNoDataRightsLifecycleQueryUpdate", "DataRightsRequest"],
  ["server/models/ErasureLegalHold.ts", "ErasureLegalHoldSchema", "assertNoLegalHoldLifecycleQueryUpdate", "ErasureLegalHold"],
];

for (const [path, schema, guard, model] of cases) {
  test(`${model} lifecycle middleware is registered before model compilation`, async () => {
    const source = await readFile(new URL(`../${path}`, import.meta.url), "utf8");
    const exportAt = source.indexOf(`export default mongoose.models.${model} || mongoose.model('${model}', ${schema});`);
    assert.notEqual(exportAt, -1, "model export/compilation statement exists");
    const operations = ["updateOne", "updateMany", "findOneAndUpdate"];
    for (const operation of operations) {
      const hookAt = source.indexOf(`${schema}.pre('${operation}'`);
      assert.notEqual(hookAt, -1, `${operation} guard exists`);
      assert.ok(hookAt < exportAt, `${operation} guard must be registered before mongoose.model compiles schema`);
    }
    for (const operation of ["replaceOne", "findOneAndReplace"]) {
      const hookAt = source.indexOf(`${schema}.pre('${operation}'`);
      assert.notEqual(hookAt, -1, `${operation} replacement guard exists`);
      assert.ok(hookAt < exportAt, `${operation} guard must be registered before mongoose.model compiles schema`);
    }
    assert.ok(source.includes(guard), "lifecycle query guard is imported and used");
  });
}
