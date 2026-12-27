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
    const hookRegistrationAt = source.search(/for \(const operation of \['update', 'updateOne', 'updateMany', 'findOneAndUpdate'\] as const\) \{/);
    const replacementRegistrationAt = source.indexOf(`for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {`);
    assert.notEqual(hookRegistrationAt, -1, "query middleware registration loop exists");
    assert.notEqual(replacementRegistrationAt, -1, "replacement middleware registration loop exists");
    assert.ok(hookRegistrationAt < exportAt, "query guards must register before mongoose.model compiles schema");
    assert.ok(replacementRegistrationAt < exportAt, "replacement guards must register before mongoose.model compiles schema");
    assert.ok(source.includes(`${schema}.pre(operation`), "query middleware is attached to schema");
    assert.ok(source.includes(guard), "lifecycle query guard is imported and used");
  });
}
