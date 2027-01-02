import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");
const cssForTest = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");

test("mobile navigation closes on Escape and cleans up its listener", () => {
  assert.match(app, /if\(!mobile\) return;/);
  assert.match(app, /if\(event\.key==="Escape"\)\{[\s\S]*?event\.preventDefault\(\);[\s\S]*?setMobile\(false\);/);
  assert.match(app, /window\.removeEventListener\("keydown",containDrawerFocus\)/);
});

test("mobile menu trigger exposes its disclosure state and controlled navigation", () => {
  assert.match(app, /id="primary-navigation" aria-label="Primary navigation"/);
  assert.match(app, /aria-controls="primary-navigation" aria-expanded=\{mobile\}/);
  assert.match(app, /aria-label="Open menu"/);
});

test("navigation search renders only groups containing matching links", () => {
  assert.match(app, /filterNavigationItems\(visible,query\)/);
  assert.match(app, /const groups=\[\.\.\.new Set\(filtered\.map\(n=>n\.group\)\)\];/);
  assert.doesNotMatch(app, /const groups=\[\.\.\.new Set\(visible\.map\(n=>n\.group\)\)\]/);
});

test("closed mobile navigation is removed from keyboard navigation", () => {
  assert.match(cssForTest, /@media\(max-width:760px\)\{\.sidebar\{[^}]*visibility:hidden/);
  assert.match(cssForTest, /\.sidebar\.open\{[^}]*visibility:visible/);
});

test("closing mobile navigation restores focus to its menu trigger", () => {
  assert.match(app, /const menuButtonRef=useRef<HTMLButtonElement>\(null\)/);
  assert.match(app, /if\(wasMobileOpen\.current&&!mobile\)\{[\s\S]*?trigger&&trigger\.getClientRects\(\)\.length>0[\s\S]*?document\.getElementById\("main-content"\)\?\.focus\(\)/);
  assert.match(app, /ref=\{menuButtonRef\} className="icon-btn menu-btn"/);
});

test("open mobile navigation locks background scrolling and restores prior overflow styles", () => {
  assert.match(app, /if\(!mobile\) return;[\s\S]*?const root=document\.documentElement;[\s\S]*?const body=document\.body;/);
  assert.match(app, /const previousRootOverflow=root\.style\.overflow;[\s\S]*?const previousBodyOverflow=body\.style\.overflow;/);
  assert.match(app, /root\.style\.overflow="hidden";[\s\S]*?body\.style\.overflow="hidden";/);
  assert.match(app, /return \(\)=>\{[\s\S]*?root\.style\.overflow=previousRootOverflow;[\s\S]*?body\.style\.overflow=previousBodyOverflow;/);
  assert.match(app, /\},\[mobile\]\);/);
});
