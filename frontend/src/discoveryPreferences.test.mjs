import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  DISCOVERY_COUNTRY_PREFERENCES_KEY,
  readCountryPreferences,
  writeCountryPreferences,
} from "./discoveryPreferences.mjs";

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
  };
}

test("country preferences round-trip within the supplied browser storage", () => {
  const storage = memoryStorage();
  assert.equal(writeCountryPreferences(["UG", "ES"], storage), true);
  assert.deepEqual(readCountryPreferences(storage), ["ES", "UG"]);
  assert.deepEqual(JSON.parse(storage.getItem(DISCOVERY_COUNTRY_PREFERENCES_KEY)), ["ES", "UG"]);
});

test("country preferences remove duplicates and reject unknown or malformed codes", () => {
  const storage = memoryStorage();
  writeCountryPreferences(["UG", "UG", "ZZ", "Spain", null, "es"], storage);
  assert.deepEqual(readCountryPreferences(storage), ["UG"]);
});

test("missing, corrupt and non-array storage values safely mean no country restriction", () => {
  assert.deepEqual(readCountryPreferences(memoryStorage()), []);
  assert.deepEqual(readCountryPreferences(memoryStorage({ [DISCOVERY_COUNTRY_PREFERENCES_KEY]: "{" })), []);
  assert.deepEqual(readCountryPreferences(memoryStorage({ [DISCOVERY_COUNTRY_PREFERENCES_KEY]: JSON.stringify({ country: "UG" }) })), []);
});

test("storage access failures do not break the Discover preview", () => {
  const denied = {
    getItem() { throw new Error("storage denied"); },
    setItem() { throw new Error("storage denied"); },
  };
  assert.deepEqual(readCountryPreferences(denied), []);
  assert.equal(writeCountryPreferences(["UG"], denied), false);
});

test("empty preferences are stored as an explicit unrestricted selection", () => {
  const storage = memoryStorage();
  assert.equal(writeCountryPreferences([], storage), true);
  assert.deepEqual(readCountryPreferences(storage), []);
});

test("Discover restores saved preferences and writes updates without claiming live integration", () => {
  const appSource = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");
  assert.match(appSource, /useState<string\[]>\(\(\)=>readCountryPreferences\(\)\)/);
  assert.match(appSource, /writeCountryPreferences\(selectedCountries\)/);
  assert.match(appSource, /saved in this browser and restored after reopening/);
  assert.match(appSource, /not synced to your member profile or applied to live discovery/);
});

test("browser-local preference storage survives a fresh reader instance", () => {
  const browserStorage = memoryStorage();
  assert.equal(writeCountryPreferences(["NG", "GB"], browserStorage), true);
  const reloadedReader = readCountryPreferences(browserStorage);
  assert.deepEqual(reloadedReader, ["GB", "NG"]);
});


test("throwing storage method accessors fail closed without breaking Discover", () => {
  const readAccessor = {};
  Object.defineProperty(readAccessor, "getItem", {
    get() { throw new Error("storage getter denied"); },
  });
  assert.deepEqual(readCountryPreferences(readAccessor), []);

  const writeAccessor = {};
  Object.defineProperty(writeAccessor, "setItem", {
    get() { throw new Error("storage getter denied"); },
  });
  assert.equal(writeCountryPreferences(["UG"], writeAccessor), false);
});

test("storage proxies that reject method inspection fail closed", () => {
  const denied = new Proxy({}, {
    get() { throw new Error("storage access denied"); },
  });
  assert.deepEqual(readCountryPreferences(denied), []);
  assert.equal(writeCountryPreferences(["UG"], denied), false);
});

test("preference writes snapshot own data elements without invoking array getters", () => {
  const storage = memoryStorage();
  let getterCalls = 0;
  const values = ["UG", "ES"];
  Object.defineProperty(values, "0", {
    configurable: true,
    enumerable: true,
    get() {
      getterCalls += 1;
      return "NG";
    },
  });
  assert.equal(writeCountryPreferences(values, storage), true);
  assert.deepEqual(readCountryPreferences(storage), []);
  assert.equal(getterCalls, 0);
});

test("preference writes fail closed for sparse, inherited and hostile array records", () => {
  const storage = memoryStorage();
  const sparse = [];
  sparse.length = 1;
  assert.equal(writeCountryPreferences(sparse, storage), true);
  assert.deepEqual(readCountryPreferences(storage), []);

  const inherited = Object.assign(Object.create({ 0: "NG" }), ["UG"]);
  assert.equal(writeCountryPreferences(inherited, storage), true);
  assert.deepEqual(readCountryPreferences(storage), []);

  const hostile = new Proxy(["UG"], {
    ownKeys() { throw new Error("hostile array reflection"); },
  });
  assert.equal(writeCountryPreferences(hostile, storage), false);
  assert.deepEqual(readCountryPreferences(storage), []);
});


import { COUNTRIES, searchCountries } from "./countries.mjs";

test("global Discover catalogue retains all 249 assigned country and territory entries", () => {
  assert.equal(COUNTRIES.length, 249);
  for (const code of ["AF", "NG", "ES", "US", "HK", "PR", "AQ"]) {
    assert.ok(COUNTRIES.some((country) => country.code === code), `missing catalogue entry: ${code}`);
  }
});

test("country catalogue identifiers are unique uppercase two-letter codes", () => {
  const codes = COUNTRIES.map(({ code }) => code);
  assert.equal(new Set(codes).size, codes.length);
  for (const code of codes) assert.match(code, /^[A-Z]{2}$/);
});

test("every catalogue entry has a non-empty display name", () => {
  for (const country of COUNTRIES) {
    assert.equal(typeof country.name, "string");
    assert.ok(country.name.trim().length > 0);
  }
});

test("unfiltered country search returns the complete catalogue", () => {
  const results = searchCountries("");
  assert.equal(results.length, COUNTRIES.length);
  assert.deepEqual(results.map(({ code }) => code).sort(), COUNTRIES.map(({ code }) => code).sort());
});

test("country search covers African, diaspora and territory entries", () => {
  assert.deepEqual(searchCountries("nigeria").map(({ code }) => code), ["NG"]);
  assert.deepEqual(searchCountries("UG").map(({ code }) => code), ["UG"]);
  assert.deepEqual(searchCountries("spain").map(({ code }) => code), ["ES"]);
  assert.deepEqual(searchCountries("puerto rico").map(({ code }) => code), ["PR"]);
  assert.deepEqual(searchCountries("hong kong").map(({ code }) => code), ["HK"]);
});

test("country search normalizes accents and common aliases", () => {
  assert.deepEqual(searchCountries("cote divoire").map(({ code }) => code), ["CI"]);
  assert.deepEqual(searchCountries("ivory coast").map(({ code }) => code), ["CI"]);
  assert.deepEqual(searchCountries("usa").map(({ code }) => code), ["US"]);
  assert.deepEqual(searchCountries("uk").map(({ code }) => code), ["GB"]);
});
