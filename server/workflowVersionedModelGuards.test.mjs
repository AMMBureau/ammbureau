import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  assertNoAppointmentLifecycleQueryUpdate,
  assertNoModerationCaseLifecycleQueryUpdate,
  assertNoModerationAppealLifecycleQueryUpdate,
  assertNoWaliRelationshipLifecycleQueryUpdate,
  assertNoNikahChecklistLifecycleQueryUpdate,
  assertNoMahrAgreementLifecycleQueryUpdate,
} from "./lifecycleQueryUpdatePolicy.mjs";

const cases = [
  ["Appointment", assertNoAppointmentLifecycleQueryUpdate, ["status", "counselorId", "preferredAt", "counselorNote"]],
  ["ModerationCase", assertNoModerationCaseLifecycleQueryUpdate, ["status", "priority", "assignedTo", "resolution", "resolvedBy", "actions", "suspensionExpiryClaimedAt"]],
  ["ModerationAppeal", assertNoModerationAppealLifecycleQueryUpdate, ["status", "reviewerId", "reviewNote", "reviewedAt"]],
  ["WaliRelationship", assertNoWaliRelationshipLifecycleQueryUpdate, ["status", "waliAccountId", "consentAt", "consentExpiresAt", "grantedScopes"]],
  ["NikahChecklist", assertNoNikahChecklistLifecycleQueryUpdate, ["tasks"]],
  ["MahrAgreement", assertNoMahrAgreementLifecycleQueryUpdate, ["status", "amountText", "currency", "conditions"]],
];

for (const [name, guard, fields] of cases) {
  test(name + " blocks protected lifecycle query mutations", () => {
    for (const field of fields) {
      assert.throws(() => guard({ $set: { [field]: "changed" } }), /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
      assert.throws(() => guard({ $rename: { safe: "nested." + field } }), /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
    }
    assert.equal(guard({ $set: { description: "ordinary metadata" } }), true);
  });
}

test("workflow models use optimistic versioning and block replacement and bulk bypasses", async () => {
  for (const name of cases.map(([name]) => name)) {
    const source = await readFile(new URL("./models/" + name + ".ts", import.meta.url), "utf8");
    assert.match(source, /versionKey:\s*[\x27"]version[\x27"],\s*optimisticConcurrency:\s*true/);
    assert.match(source, /REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE/);
    assert.match(source, /static\([\x27"]bulkWrite[\x27"]/);
    assert.match(source, /static\([\x27"]bulkSave[\x27"]/);
  }
});
