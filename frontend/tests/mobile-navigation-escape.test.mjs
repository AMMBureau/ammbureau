import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");

test("mobile navigation closes on Escape and cleans up its listener", () => {
  assert.match(app, /if\(!mobile\) return;/);
  assert.match(app, /if\(event\.key===\\?"Escape\\?"\) setMobile\(false\);/);
  assert.match(app, /window\.removeEventListener\("keydown",closeOnEscape\)/);
});

test("mobile menu trigger exposes its disclosure state and controlled navigation", () => {
  assert.match(app, /id="primary-navigation" aria-label="Primary navigation"/);
  assert.match(app, /aria-controls="primary-navigation" aria-expanded=\{mobile\}/);
  assert.match(app, /aria-label="Open menu"/);
});
