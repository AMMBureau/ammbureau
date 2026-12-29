import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  assertNoIntroductionLifecycleQueryUpdate,
  assertNoVerificationLifecycleQueryUpdate,
  assertNoChapterLifecycleQueryUpdate,
  assertNoEventLifecycleQueryUpdate,
} from "./lifecycleQueryUpdatePolicy.mjs";

const cases = [
  ["Introduction", assertNoIntroductionLifecycleQueryUpdate, ["status", "waliDecision", "waliReviewedAt", "consentedAt", "waliId", "meetingAt"]],
  ["VerificationCase", assertNoVerificationLifecycleQueryUpdate, ["status", "reviewerId", "reviewNote", "reviewedAt"]],
  ["Chapter", assertNoChapterLifecycleQueryUpdate, ["active"]],
  ["Event", assertNoEventLifecycleQueryUpdate, ["registrations", "capacity", "active"]],
];

for (const [name, guard, fields] of cases) {
  test(name + " blocks lifecycle fields in direct, dotted, operator and rename updates", () => {
    for (const field of fields) {
      assert.throws(() => guard({ $set: { [field]: "changed" } }), /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
      assert.throws(() => guard({ $inc: { ["nested." + field]: 1 } }), /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
      assert.throws(() => guard({ $rename: { safe: "nested." + field } }), /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
    }
    assert.equal(guard({ $set: { description: "ordinary metadata" } }), true);
  });
}

test("versioned lifecycle model schemas use optimistic document concurrency and reject bypass APIs", async () => {
  for (const name of ["Introduction", "VerificationCase", "Chapter", "Event"]) {
    const source = await readFile(new URL("./models/" + name + ".ts", import.meta.url), "utf8");
    assert.match(source, /versionKey:\s*['"]version['"],\s*optimisticConcurrency:\s*true/);
    assert.match(source, /pre\(operation,\s*function\s*\(\)\s*\{\s*assertNo/);
    assert.match(source, /REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE/);
    assert.match(source, /static\(['"]bulkWrite['"]/);
    assert.match(source, /static\(['"]bulkSave['"]/);
  }
});
