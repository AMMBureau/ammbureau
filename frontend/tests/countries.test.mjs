import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COUNTRIES, searchCountries } from "../src/countries.mjs";

test("Discover exposes the full country result count and a keyboard-scrollable results region", () => {
  const appSource = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(appSource, /\{visibleCountries\.length\} results out of \{COUNTRIES\.length\} countries and territories/);
  assert.match(appSource, /role="region" aria-label="Country and territory results — scroll to browse"[^>]*tabIndex=\{0\}/);
  assert.match(appSource, /country-list-help/);
  assert.match(styles, /max-height:min\(60vh,640px\)/);
  assert.match(styles, /overscroll-behavior:contain/);
});

test("the assigned ISO alpha-2 country and territory dataset has 249 unique entries", () => {
  assert.equal(COUNTRIES.length, 249);
  const codes = COUNTRIES.map(({ code }) => code);
  assert.equal(new Set(codes).size, 249);
  assert.ok(codes.every((code) => /^[A-Z]{2}$/.test(code)));
  assert.ok(COUNTRIES.every(({ name }) => typeof name === "string" && name.trim().length > 0));
});

test("country dataset and records are immutable", () => {
  assert.ok(Object.isFrozen(COUNTRIES));
  assert.ok(COUNTRIES.every((country) => Object.isFrozen(country)));
});

test("exact ISO alpha-2 code search returns its single country", () => {
  assert.deepEqual(searchCountries("us").map(({ code }) => code), ["US"]);
});

test("partial ISO code search matches code prefixes", () => {
  const codes = searchCountries("u").map(({ code }) => code);
  assert.ok(codes.includes("UG"));
  assert.ok(codes.includes("UA"));
  assert.ok(codes.includes("US"));
});

test("name search is case-insensitive and accent-insensitive", () => {
  assert.deepEqual(searchCountries("CURACAO").map(({ code }) => code), ["CW"]);
  assert.deepEqual(searchCountries("aland islands").map(({ code }) => code), ["AX"]);
});

test("search trims whitespace and returns an empty list for no match", () => {
  assert.deepEqual(searchCountries("  US  ").map(({ code }) => code), ["US"]);
  assert.deepEqual(searchCountries("no-such-country-or-code"), []);
});

test("every catalogue entry is individually searchable by its exact ISO code", () => {
  for (const { code, name } of COUNTRIES) {
    assert.deepEqual(searchCountries(code.toLowerCase()), [{ code, name }], `code lookup failed for ${code}`);
  }
});

test("empty country search returns the full catalogue in stable alphabetical order", () => {
  const results = searchCountries("   ");
  assert.equal(results.length, COUNTRIES.length);
  assert.deepEqual(
    results.map(({ name }) => name),
    [...results.map(({ name }) => name)].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" })),
  );
});

test("Discover expands all 249 country and territory entries by default", () => {
  const appSource = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
  assert.match(appSource, /const \[showAllCountries,setShowAllCountries\]=useState\(true\)/);
  assert.match(appSource, /showAllCountries\?"The full catalogue is expanded below\."/);
});
