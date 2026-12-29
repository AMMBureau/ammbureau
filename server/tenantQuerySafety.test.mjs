import test from "node:test";
import assert from "node:assert/strict";
import {
  hasUnsafeTenantAggregation,
  hasUnsafeTenantFilter,
  hasUnsafeTenantUpdate,
} from "./tenantQuerySafety.mjs";

test("tenant aggregation accepts ordinary tenant-scoped stages", () => {
  assert.equal(hasUnsafeTenantAggregation([
    { $match: { status: "active" } },
    { $group: { _id: "$tenantId", total: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]), false);
});

test("tenant aggregation rejects cross-collection, output and unscoped source stages", () => {
  for (const stage of [
    { $lookup: { from: "members", localField: "_id", foreignField: "_id", as: "joined" } },
    { $unionWith: "members" },
    { $graphLookup: { from: "members", startWith: "$_id", connectFromField: "_id", connectToField: "_id", as: "related" } },
    { $out: "exported" },
    { $merge: { into: "exported" } },
    { $search: { text: { query: "x", path: "name" } } },
    { $geoNear: { near: { type: "Point", coordinates: [0, 0] }, distanceField: "distance" } },
  ]) {
    assert.equal(hasUnsafeTenantAggregation([stage]), true, JSON.stringify(stage));
  }
});

test("tenant aggregation rejects nested prohibited stages, cycles and accessor-backed data", () => {
  assert.equal(hasUnsafeTenantAggregation([{ $facet: { records: [{ $lookup: { from: "members", pipeline: [], as: "x" } }] } }]), true);

  const cyclic = { $match: { status: "active" } };
  cyclic.loop = cyclic;
  assert.equal(hasUnsafeTenantAggregation([cyclic]), true);

  let getterCalls = 0;
  const filter = {};
  Object.defineProperty(filter, "status", {
    enumerable: true,
    get() { getterCalls += 1; return "active"; },
  });
  assert.equal(hasUnsafeTenantAggregation([{ $match: filter }]), true);
  assert.equal(getterCalls, 0);
});

test("tenant query filters reject executable operators and malformed objects", () => {
  assert.equal(hasUnsafeTenantFilter({ tenantId: "tenant-a", status: "active" }), false);
  assert.equal(hasUnsafeTenantFilter({ $or: [{ status: "active" }, { status: "pending" }] }), false);
  assert.equal(hasUnsafeTenantFilter({ $where: "return true" }), true);
  assert.equal(hasUnsafeTenantFilter({ nested: { $function: { body: "return true" } } }), true);
  assert.equal(hasUnsafeTenantFilter(null), true);
  assert.equal(hasUnsafeTenantFilter([]), true);
});

test("tenant query filters reject accessor-backed and cyclic values without invoking getters", () => {
  let getterCalls = 0;
  const accessor = {};
  Object.defineProperty(accessor, "status", {
    enumerable: true,
    get() { getterCalls += 1; return "active"; },
  });
  assert.equal(hasUnsafeTenantFilter(accessor), true);
  assert.equal(getterCalls, 0);

  const cyclic = {};
  cyclic.self = cyclic;
  assert.equal(hasUnsafeTenantFilter(cyclic), true);
});

test("tenant updates reject ownership and demo-provenance mutation at every nesting level", () => {
  assert.equal(hasUnsafeTenantUpdate({ $set: { displayName: "Member" } }), false);
  for (const update of [
    { $set: { tenantId: "tenant-b" } },
    { $set: { demoBatchId: "batch-b" } },
    { $unset: { isDemoData: 1 } },
    { $set: { "profile.tenantId": "tenant-b" } },
    { $set: { nested: { demoBatchId: "batch-b" } } },
    { $rename: { displayName: "tenantId" } },
    [{ $set: { tenantId: "tenant-b" } }],
    null,
  ]) {
    assert.equal(hasUnsafeTenantUpdate(update), true);
  }
});

test("tenant upsert stamping may set only root protected fields in $setOnInsert", () => {
  assert.equal(hasUnsafeTenantUpdate({
    $set: { displayName: "Member" },
    $setOnInsert: { tenantId: "tenant-a", demoBatchId: "batch-a", isDemoData: true },
  }), false);
  assert.equal(hasUnsafeTenantUpdate({
    $setOnInsert: { "profile.tenantId": "tenant-a" },
  }), true);
  assert.equal(hasUnsafeTenantUpdate({
    $setOnInsert: { nested: { isDemoData: true } },
  }), true);
});

test("tenant update inspection rejects accessor-backed and cyclic operator payloads", () => {
  let getterCalls = 0;
  const values = {};
  Object.defineProperty(values, "displayName", {
    enumerable: true,
    get() { getterCalls += 1; return "Member"; },
  });
  assert.equal(hasUnsafeTenantUpdate({ $set: values }), true);
  assert.equal(getterCalls, 0);

  const cyclicValues = {};
  cyclicValues.self = cyclicValues;
  assert.equal(hasUnsafeTenantUpdate({ $set: cyclicValues }), true);
});
