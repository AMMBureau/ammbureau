import test from "node:test";
import assert from "node:assert/strict";
import { filterNavigationItems, parseAreaHash } from "./navigation.mjs";

const areas = ["Overview", "My profile", "Wali & family"];

test("parseAreaHash accepts hash routes and encoded labels only from the allowlist", () => {
  assert.equal(parseAreaHash("#/Overview", areas, "Overview"), "Overview");
  assert.equal(parseAreaHash("#/Wali%20%26%20family", areas, "Overview"), "Wali & family");
  assert.equal(parseAreaHash("#My%20profile", areas, "Overview"), "My profile");
});

test("parseAreaHash falls back for unknown, malformed and non-string routes", () => {
  const fallback = "Overview";
  assert.equal(parseAreaHash("#/MAC", areas, fallback), fallback);
  assert.equal(parseAreaHash("#/%E0%A4%A", areas, fallback), fallback);
  assert.equal(parseAreaHash(null, areas, fallback), fallback);
  assert.equal(parseAreaHash("#/Overview", null, fallback), fallback);
});

test("filterNavigationItems matches labels case-insensitively after trimming", () => {
  const items = [{ label: "My profile" }, { label: "Wali & family" }, { label: "Overview" }];
  assert.deepEqual(filterNavigationItems(items, "  WALi "), [{ label: "Wali & family" }]);
  assert.deepEqual(filterNavigationItems(items, ""), items);
  assert.deepEqual(filterNavigationItems(items, "   "), items);
});

test("filterNavigationItems safely handles missing collections and non-string labels", () => {
  assert.deepEqual(filterNavigationItems(null, "overview"), []);
  assert.deepEqual(filterNavigationItems([null, {}, { label: 7 }, { label: "Overview" }], "overview"), [{ label: "Overview" }]);
});
