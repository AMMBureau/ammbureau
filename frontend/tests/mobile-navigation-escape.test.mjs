import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");
const cssForTest = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");

test("mobile navigation closes on Escape and cleans up its listener", () => {
  assert.match(app, /if\(!mobile\) return;/);
  assert.match(app, /if\\(event\\.key==="Escape"\\)\\{[\\s\\S]*?event\\.preventDefault\\(\\);[\\s\\S]*?setMobile\\(false\\);/);
  assert.match(app, /window\\.removeEventListener\\("keydown",containDrawerFocus\\)/);
});

test("mobile menu trigger exposes its disclosure state and controlled navigation", () => {
  assert.match(app, /id="primary-navigation" aria-label="Primary navigation"/);
  assert.match(app, /aria-controls="primary-navigation" aria-expanded=\{mobile\}/);
  assert.match(app, /aria-label="Open menu"/);
});

test("navigation search renders only groups containing matching links", () => {
  assert.match(app, /const filtered=visible\.filter\(n=>n\.label\.toLowerCase\(\)\.includes\(query\.toLowerCase\(\)\)\);\s*const groups=\[\.\.\.new Set\(filtered\.map\(n=>n\.group\)\)\];/);
  assert.doesNotMatch(app, /const groups=\[\.\.\.new Set\(visible\.map\(n=>n\.group\)\)\]/);
});

test("closed mobile navigation is removed from keyboard navigation", () => {
  assert.match(cssForTest, /@media\(max-width:760px\)\{\.sidebar\{[^}]*visibility:hidden/);
  assert.match(cssForTest, /\.sidebar\.open\{[^}]*visibility:visible/);
});

test("closing mobile navigation restores focus to its menu trigger", () => {
  assert.match(app, /const menuButtonRef=useRef<HTMLButtonElement>\(null\)/);
  assert.match(app, /if\(wasMobileOpen\.current&&!mobile\) menuButtonRef\.current\?\.focus\(\)/);
  assert.match(app, /ref=\{menuButtonRef\} className="icon-btn menu-btn"/);
});
