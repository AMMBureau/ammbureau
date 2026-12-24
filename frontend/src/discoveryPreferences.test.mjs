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
