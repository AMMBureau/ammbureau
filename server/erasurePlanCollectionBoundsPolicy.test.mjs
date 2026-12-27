import test from "node:test";
import assert from "node:assert/strict";
import { assertErasurePlanCollectionBounds } from "./erasurePlanCollectionBoundsPolicy.mjs";

const counts = (overrides = {}) => ({ categories: 64, holdIds: 100, blockers: 100, approvals: 50, ...overrides });

test("accepts each erasure-plan preview collection at its configured ceiling", () => {
  assert.equal(assertErasurePlanCollectionBounds(counts()), true);
});
test("rejects collection counts above each independent ceiling", () => {
  for (const [field, value] of Object.entries({ categories: 65, holdIds: 101, blockers: 101, approvals: 51 })) {
    assert.throws(() => assertErasurePlanCollectionBounds(counts({ [field]: value })), new RegExp(`${field.toUpperCase()}_LIMIT_EXCEEDED`));
  }
});
test("rejects negative, fractional and unsafe collection counts", () => {
  for (const value of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, NaN]) {
    assert.throws(() => assertErasurePlanCollectionBounds(counts({ categories: value })), /COLLECTION_COUNT_INVALID/);
  }
});
test("rejects malformed, inherited and accessor-backed count records", () => {
  assert.throws(() => assertErasurePlanCollectionBounds(null), /COLLECTION_COUNTS_INVALID/);
  assert.throws(() => assertErasurePlanCollectionBounds(Object.assign(Object.create({ extra: 1 }), counts())), /COLLECTION_COUNTS_INVALID/);
  const hostile = counts();
  Object.defineProperty(hostile, "categories", { enumerable: true, get() { throw new Error("getter executed"); } });
  assert.throws(() => assertErasurePlanCollectionBounds(hostile), /COLLECTION_COUNTS_INVALID/);
});
