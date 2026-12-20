import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { filterNavigationItems, parseAreaHash } from "../src/navigation.mjs";

const areas = ["Overview", "My profile", "Discover"];

test("parses a known plain hash route", () => {
  assert.equal(parseAreaHash("#/Discover", areas, "Overview"), "Discover");
});

test("decodes spaces in a known route", () => {
  assert.equal(parseAreaHash("#/My%20profile", areas, "Overview"), "My profile");
});

test("falls back for unknown routes", () => {
  assert.equal(parseAreaHash("#/Unknown", areas, "Overview"), "Overview");
});

test("falls back for malformed percent encoding", () => {
  assert.equal(parseAreaHash("#/My%ZZprofile", areas, "Overview"), "Overview");
});

test("falls back for empty or invalid inputs", () => {
  assert.equal(parseAreaHash("#", areas, "Overview"), "Overview");
  assert.equal(parseAreaHash(null, areas, "Overview"), "Overview");
});

test("navigation search ignores leading and trailing whitespace", () => {
  assert.deepEqual(filterNavigationItems(areas.map((label) => ({ label })), "  Discover  "), [{ label: "Discover" }]);
});
test("navigation search is case-insensitive and trims whitespace", () => {
  assert.deepEqual(filterNavigationItems(areas.map((label) => ({ label })), "  MY PROF "), [{ label: "My profile" }]);
});
test("empty navigation search returns every visible item in original order", () => {
  const items = areas.map((label) => ({ label }));
  assert.deepEqual(filterNavigationItems(items, "   "), items);
});
test("navigation search safely handles invalid collections and null queries", () => {
  assert.deepEqual(filterNavigationItems(null, "Discover"), []);
  assert.deepEqual(filterNavigationItems(areas.map((label) => ({ label })), null), areas.map((label) => ({ label })));
});

test("navigation search is locale-independent for ASCII labels", () => {
  const items = [{ label: "Introductions" }, { label: "Overview" }];
  assert.deepEqual(filterNavigationItems(items, "introductions"), [items[0]]);
  assert.deepEqual(filterNavigationItems(items, "INTRODUCTIONS"), [items[0]]);
  const source = readFileSync(new URL("../src/navigation.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(source, /toLocaleLowerCase/);
});
