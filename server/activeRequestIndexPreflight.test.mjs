import test from "node:test";
import assert from "node:assert/strict";
import { preflightActiveRequestIndexes, ACTIVE_REQUEST_INDEX_SPECS } from "./activeRequestIndexPreflight.mjs";

function database({ unsupported = false, duplicates = false, invalid = false } = {}) {
  const calls = [];
  return {
    calls,
    collection(name) {
      return {
        aggregate(pipeline) {
          calls.push({ name, pipeline });
          if (unsupported) return { toArray: async () => [] };
          return {
            maxTimeMS(value) {
              calls.at(-1).maxTimeMS = value;
              return this;
            },
            async toArray() {
              return pipeline.some(stage => stage.$group)
                ? (duplicates ? [{ duplicateCount: 2 }] : [])
                : (invalid ? [{ invalidCount: 1 }] : [{ invalidCount: 0 }]);
            },
          };
        },
      };
    },
  };
}

test("bounds both read-only aggregations for every active-request collection", async () => {
  const db = database();
  const result = await preflightActiveRequestIndexes(db);
  assert.equal(result.ready, true);
  assert.equal(result.readOnly, true);
  assert.equal(db.calls.length, ACTIVE_REQUEST_INDEX_SPECS.length * 2);
  assert.deepEqual(db.calls.map(call => call.maxTimeMS), Array(6).fill(10_000));
  assert.ok(db.calls.every(call => ACTIVE_REQUEST_INDEX_SPECS.some(spec => spec.collection === call.name)));
});

test("fails closed when the aggregation cursor cannot enforce maxTimeMS", async () => {
  const db = database({ unsupported: true });
  await assert.rejects(() => preflightActiveRequestIndexes(db), /bounded aggregation cursor/);
});

test("retains duplicate and invalid-identity blockers under bounded scans", async () => {
  const duplicateDb = database({ duplicates: true });
  const duplicateResult = await preflightActiveRequestIndexes(duplicateDb);
  assert.equal(duplicateResult.ready, false);
  assert.ok(duplicateResult.results.every(result => result.duplicateGroupsSampled === 1));

  const invalidDb = database({ invalid: true });
  const invalidResult = await preflightActiveRequestIndexes(invalidDb);
  assert.equal(invalidResult.ready, false);
  assert.ok(invalidResult.results.every(result => result.invalidIdentityCount === 1));
});
