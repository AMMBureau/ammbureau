import test from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES, searchCountries } from "./countries.mjs";

test("country baseline contains 195 unique ISO alpha-2 entries", () => {
  assert.equal(COUNTRIES.length, 195);
  assert.equal(new Set(COUNTRIES.map(({ code }) => code)).size, 195);
  assert.ok(COUNTRIES.every(({ code, name }) => /^[A-Z]{2}$/.test(code) && name.length > 0));
});

test("country search matches names case-insensitively and exact codes", () => {
  assert.deepEqual(searchCountries("spain").map(({ code }) => code), ["ES"]);
  assert.deepEqual(searchCountries("UG").map(({ name }) => name), ["Uganda"]);
  assert.ok(searchCountries("united").some(({ code }) => code === "GB"));
});

test("empty country search returns the full baseline", () => {
  assert.equal(searchCountries("").length, 195);
});
