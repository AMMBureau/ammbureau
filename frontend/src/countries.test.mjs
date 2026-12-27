import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COUNTRIES, searchCountries } from "./countries.mjs";

test("country and territory dataset contains 249 unique ISO alpha-2 entries", () => {
  assert.equal(COUNTRIES.length, 249);
  assert.equal(new Set(COUNTRIES.map(({ code }) => code)).size, 249);
  assert.ok(COUNTRIES.every(({ code, name }) => /^[A-Z]{2}$/.test(code) && name.length > 0));
});

test("country search matches names case-insensitively and exact codes", () => {
  assert.deepEqual(searchCountries("spain").map(({ code }) => code), ["ES"]);
  assert.deepEqual(searchCountries("UG").map(({ name }) => name), ["Uganda"]);
  assert.ok(searchCountries("united").some(({ code }) => code === "GB"));
});

test("country search ignores accents and diacritic differences", () => {
  assert.deepEqual(searchCountries("Curacao").map(({ code }) => code), ["CW"]);
  assert.deepEqual(searchCountries("cote d'ivoire").map(({ code }) => code), ["CI"]);
  assert.ok(searchCountries("aland").some(({ code }) => code === "AX"));
});

test("empty country search returns all 249 entries alphabetically without mutating the source dataset", () => {
  const results = searchCountries("");
  assert.equal(results.length, 249);
  assert.equal(new Set(results.map(({ code }) => code)).size, 249);
  const normalize = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const expected = [...results].sort((a, b) => normalize(a.name).localeCompare(normalize(b.name)));
  assert.deepEqual(results, expected);
  assert.equal(COUNTRIES[0].code, "AF");
});

test("Discover uses the shared exact-code-first country search helper", () => {
  const appSource = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");
  assert.match(appSource, /import \{ COUNTRIES, searchCountries \} from "\.\/countries\.mjs";/);
  assert.match(appSource, /useMemo\(\(\)=>searchCountries\(countryQuery\),\[countryQuery\]\)/);
});

test("global territory coverage includes commonly omitted ISO areas", () => {
  const expected = ["AX", "BQ", "CW", "EH", "FO", "GF", "HK", "MO", "PR", "RE", "TW", "VI"];
  for (const code of expected) assert.ok(COUNTRIES.some((entry) => entry.code === code), `missing ISO area ${code}`);
  assert.equal(searchCountries("Puerto Rico")[0]?.code, "PR");
  assert.equal(searchCountries("TW")[0]?.name, "Taiwan");
});
test("dynamic preview notices are announced politely to assistive technology", () => {
  const appSource = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");
  assert.match(appSource, /className="notice" role="status" aria-live="polite"/);
});

test("country search recognizes common member-entered aliases without changing canonical ISO codes", () => {
  const aliases = new Map([
    ["UK", "GB"], ["USA", "US"], ["UAE", "AE"], ["Ivory Coast", "CI"],
    ["DR Congo", "CD"], ["DRC", "CD"], ["Congo Kinshasa", "CD"],
    ["Republic of the Congo", "CG"], ["Czech Republic", "CZ"],
    ["Swaziland", "SZ"], ["Burma", "MM"], ["Cape Verde", "CV"],
    ["East Timor", "TL"], ["Macau", "MO"], ["Reunion Island", "RE"],
  ]);
  for (const [query, code] of aliases) {
    assert.deepEqual(searchCountries(query).map(({ code: result }) => result), [code], query);
  }
  assert.equal(searchCountries("Ivory Coast")[0].name, "Côte d’Ivoire");
});

test("country matching is locale-independent for ASCII names and ISO codes", () => {
  assert.deepEqual(searchCountries("iceland").map(({ code }) => code), ["IS"]);
  assert.deepEqual(searchCountries("ICELAND").map(({ code }) => code), ["IS"]);
  assert.deepEqual(searchCountries("is").map(({ name }) => name), ["Iceland"]);
  const source = readFileSync(new URL("./countries.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(source, /toLocaleLowerCase/);
});


test("Discover lets members expand the full country and territory catalogue without an inner scroll limit", () => {
  const appSource = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");
  const cssSource = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
  assert.match(appSource, /showAllCountries/);
  assert.match(appSource, /Show all countries/);
  assert.match(appSource, /aria-expanded=\{showAllCountries\}/);
  assert.match(appSource, /aria-controls="discover-country-results"/);
  assert.match(appSource, /className=\{showAllCountries\?"country-list expanded":"country-list"\}/);
  assert.match(cssSource, /\.country-list\.expanded\{max-height:none;overflow:visible\}/);
  assert.equal(COUNTRIES.length, 249);
});

test("Discover expands all 249 country and territory entries by default", () => {
  const appSource = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");
  assert.match(appSource, /const \[showAllCountries,setShowAllCountries\]=useState\(true\)/);
  assert.match(appSource, /showAllCountries\?"The full catalogue is expanded below\."/);
  assert.match(appSource, /showAllCountries\?"All matching countries and territories are displayed\./);
});
