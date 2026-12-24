import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("./models/CrossBorderTransferAssessment.ts", import.meta.url), "utf8");

test("transfer assessment query mutations are blocked so lifecycle validation cannot be bypassed", () => {
  for (const operation of ["updateOne", "updateMany", "findOneAndUpdate", "replaceOne", "findOneAndReplace"]) {
    assert.match(source, new RegExp("'" + operation + "'"));
  }
  assert.match(source, /CROSSBORDERTRANSFERASSESSMENT_LIFECYCLE_QUERY_MUTATION_FORBIDDEN/);
  assert.match(source, /CrossBorderTransferAssessmentSchema\.pre\(operation, function \(\)/);
});

test("transfer assessment bulk mutations and deletes remain blocked", () => {
  assert.match(source, /assertLifecycleBulkWriteForbidden\('CrossBorderTransferAssessment'\)/);
  assert.match(source, /CROSSBORDERTRANSFERASSESSMENT_LIFECYCLE_DELETE_FORBIDDEN/);
});
