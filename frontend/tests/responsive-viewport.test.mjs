import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/responsive-viewport.css", import.meta.url), "utf8");
const baseCss = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const entry = readFileSync(new URL("../src/main.tsx", import.meta.url), "utf8");

test("dynamic viewport enhancement is feature detected", () => {
  assert.match(css, /@supports\s*\(height:\s*100dvh\)/);
});

test("app shell and fixed navigation drawer follow the dynamic viewport", () => {
  assert.match(css, /\.app\s*\{[^}]*min-height:\s*100dvh\s*;/s);
  assert.match(css, /\.sidebar\s*\{[^}]*height:\s*100dvh\s*;/s);
});

test("nested country results use the dynamic viewport when supported", () => {
  assert.match(css, /\.country-list\s*\{[^}]*max-height:\s*min\(60dvh,\s*640px\)\s*;/s);
});

test("legacy viewport declarations remain as fallbacks", () => {
  assert.match(baseCss, /\.app\s*\{[^}]*min-height:\s*100vh\s*;/s);
  assert.match(baseCss, /\.country-list\s*\{[^}]*max-height:\s*min\(60vh,\s*640px\)\s*;/s);
});

test("dynamic viewport stylesheet is loaded by the application entry point", () => {
  assert.match(entry, /import\s+["']\.\/responsive-viewport\.css["'];/);
});
