import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("./models/DataRightsRequest.ts", import.meta.url), "utf8");

test("DataRightsRequest applies tenant isolation and persisted lifecycle validation", () => {
  assert.match(source, /import \{ tenantIsolationPlugin \} from ['"]\.\.\/tenantContext\.js['"]/);
  assert.match(source, /import \{ assertDataRightsLifecycle \} from ['"]\.\.\/dataRightsLifecyclePolicy\.mjs['"]/);
  assert.match(source, /DataRightsRequestSchema\.plugin\(tenantIsolationPlugin\)/);
  assert.match(source, /DataRightsRequestSchema\.pre\(['"]validate['"],\s*function/);
  assert.match(source, /assertDataRightsLifecycle\(\{/);
});

test("model validation binds reviewer and approver identities to the persisted request subject", () => {
  assert.match(source, /accountId:\s*this\.accountId\s*\?\s*String\(this\.accountId\)\s*:\s*undefined/);
  assert.match(source, /reviewedBy:\s*this\.reviewedBy\s*\?\s*String\(this\.reviewedBy\)\s*:\s*undefined/);
  assert.match(source, /approvedBy:\s*this\.approvedBy\s*\?\s*String\(this\.approvedBy\)\s*:\s*undefined/);
  assert.match(source, /String\(this\.accountId\)\s*===\s*String\(this\.reviewedBy\)/);
  assert.match(source, /String\(this\.accountId\)\s*===\s*String\(this\.approvedBy\)/);
  assert.match(source, /String\(this\.reviewedBy\)\s*===\s*String\(this\.approvedBy\)/);
});

test("query mutations cannot bypass data-rights lifecycle validation", () => {
  assert.match(source, /assertNoDataRightsLifecycleQueryUpdate/);
  for (const operation of ["update", "updateOne", "updateMany", "findOneAndUpdate"]) {
    assert.match(source, new RegExp("pre\\(['\"]" + operation + "['\"]"));
  }
  for (const operation of ["replaceOne", "findOneAndReplace"]) {
    assert.match(source, new RegExp("pre\\(['\"]" + operation + "['\"]"));
  }
  assert.match(source, /DATA_RIGHTS_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE/);
});

test("bulk lifecycle writes and hard deletes are denied by the model contract", () => {
  assert.match(source, /static\(['"]bulkWrite['"]/);
  assert.match(source, /static\(['"]bulkSave['"]/);
  for (const operation of ["deleteOne", "deleteMany", "findOneAndDelete", "findOneAndRemove"]) {
    assert.match(source, new RegExp("pre\\(['\"]" + operation + "['\"]"));
  }
  assert.match(source, /DATARIGHTSREQUEST_LIFECYCLE_DELETE_FORBIDDEN/);
});

test("the schema retains tenant-scoped account and request lifecycle indexes", () => {
  assert.match(source, /accountId:\s*\{[^}]*required:\s*true[^}]*immutable:\s*true/);
  assert.match(source, /DataRightsRequestSchema\.index\(\{\s*tenantId:\s*1,\s*accountId:\s*1,\s*requestType:\s*1,\s*status:\s*1\s*\}\)/);
});
