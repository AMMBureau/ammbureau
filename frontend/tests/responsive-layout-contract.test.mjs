import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");

test("responsive shell constrains horizontal overflow at narrow viewports", () => {
  for (const rule of [
    "html{min-width:320px;overflow-x:hidden;scrollbar-gutter:stable}",
    "body,#root{min-width:0;max-width:100%;overflow-x:clip}",
    ".app,.main,.content,.topbar,.top-left,.top-actions,.page-heading,.section-grid,.panel,.module-panel{min-width:0;max-width:100%}",
    "@media(max-width:520px)",
    "grid-template-columns:repeat(2,minmax(0,1fr))",
    "env(safe-area-inset-top)",
    "prefers-reduced-motion:reduce"
  ]) assert.ok(css.includes(rule), `missing responsive rule: ${rule}`);
});

test("responsive shell allows long content to wrap instead of forcing page width", () => {
  assert.match(css, /\.content\{width:100%;overflow-wrap:anywhere\}/);
  assert.match(css, /\.page-heading p,.panel-title p,.module-panel p,.stat-card small,.update small,.task small\{overflow-wrap:anywhere\}/);
  assert.match(css, /\.country-search input\{min-width:0\}/);
});
