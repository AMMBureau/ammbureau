import test from "node:test";
import assert from "node:assert/strict";
import { parseAreaHash } from "../src/navigation.mjs";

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
