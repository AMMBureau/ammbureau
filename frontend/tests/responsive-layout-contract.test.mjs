const app = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("responsive shell constrains horizontal overflow at narrow viewports", () => {
  for (const rule of [
    "html{min-width:320px;overflow-x:hidden;scrollbar-gutter:stable}",
    "body,#root{min-width:0;max-width:100%;overflow-x:clip}",
    ".app,.main,.content,.topbar,.top-left,.top-actions,.page-heading,.section-grid,.panel,.module-panel{min-width:0;max-width:100%}",
    "@media(max-width:520px)",
    "grid-template-columns:repeat(2,minmax(0,1fr))",
    "env(safe-area-inset-top)",
    "env(safe-area-inset-left)",
    "env(safe-area-inset-right)",
    "prefers-reduced-motion:reduce"
  ]) assert.ok(css.includes(rule), `missing responsive rule: ${rule}`);
});

test("responsive shell allows long content to wrap instead of forcing page width", () => {
  assert.match(css, /\.content\{width:100%;padding-left:max\(38px,env\(safe-area-inset-left\)\);padding-right:max\(38px,env\(safe-area-inset-right\)\);overflow-wrap:anywhere\}/);
  assert.match(css, /\.page-heading p,.panel-title p,.module-panel p,.stat-card small,.update small,.task small\{overflow-wrap:anywhere\}/);
  assert.match(css, /\.country-search input\{min-width:0\}/);
});

test("mobile interactive controls meet the 44px touch-target baseline", () => {
  assert.match(css, /@media\(max-width:760px\)\{[\s\S]*?\.icon-btn,.nav-link,.primary-btn,.secondary-btn,.light-btn,.task,.text-btn,.selected-country-chip,.country-option\{min-height:44px\}/);
  assert.match(css, /\.icon-btn\{min-width:44px\}/);
});

test("320px viewport navigation reserves space for both menu and account actions", () => {
  assert.match(css, /@media\(max-width:380px\)\{[\s\S]*?\.crumb\{max-width:min\(28vw,90px\)\}/);
  assert.match(css, /\.topbar\{gap:4px;padding-left:max\(10px,env\(safe-area-inset-left\)\);padding-right:max\(10px,env\(safe-area-inset-right\)\)\}/);
  assert.match(css, /\.content\{padding-left:max\(clamp\(12px,4vw,18px\),env\(safe-area-inset-left\)\);padding-right:max\(clamp\(12px,4vw,18px\),env\(safe-area-inset-right\)\)\}/);
});

test("tablet and compact-mobile gutters survive the later safe-area baseline", () => {
  const baseline = css.indexOf(".content{width:100%;padding-left:max(38px,env(safe-area-inset-left))");
  const tablet = css.lastIndexOf("@media(min-width:761px) and (max-width:1050px)");
  const compactMobile = css.lastIndexOf("@media(min-width:521px) and (max-width:760px)");
  assert.ok(tablet > baseline, "tablet override must follow the global safe-area baseline");
  assert.ok(compactMobile > baseline, "compact-mobile override must follow the global safe-area baseline");
  assert.match(css.slice(tablet), /^@media\(min-width:761px\) and \(max-width:1050px\)\{\s*\.content\{padding-left:max\(24px,env\(safe-area-inset-left\)\);padding-right:max\(24px,env\(safe-area-inset-right\)\)\}/);
  assert.match(css.slice(compactMobile), /^@media\(min-width:521px\) and \(max-width:760px\)\{\s*\.content\{padding-left:max\(15px,env\(safe-area-inset-left\)\);padding-right:max\(15px,env\(safe-area-inset-right\)\)\}/);
});

test("320px safe-area insets allow the breadcrumb and account controls to shrink without clipping actions", () => {
  const narrow = css.slice(css.lastIndexOf("@media(max-width:380px)"));
  assert.match(narrow, /\.top-left\{flex:1 1 0;min-width:0\}/);
  assert.match(narrow, /\.crumb\{flex:1 1 0;min-width:0;max-width:min\(28vw,90px\)\}/);
  assert.match(narrow, /\.top-actions\{flex:0 1 auto\}/);
  assert.match(narrow, /\.user-chip\{flex:0 1 auto;min-width:0\}/);
});


test("fixed navigation drawer respects horizontal safe areas on landscape notched devices", () => {
  assert.match(css, /\.sidebar\{padding-left:max\(16px,env\(safe-area-inset-left\)\);padding-right:max\(16px,env\(safe-area-inset-right\)\)\}/);
  assert.match(css, /\.sidebar\{padding-top:max\(24px,env\(safe-area-inset-top\)\);padding-bottom:max\(24px,env\(safe-area-inset-bottom\)\)/);
});


test("notched mobile viewports opt into safe-area insets and protect top and bottom content", () => {
  assert.match(html, /name="viewport" content="width=device-width, initial-scale=1\.0, viewport-fit=cover"/);
  assert.match(css, /@media\(max-width:760px\)\{\s*\.topbar\{height:auto;min-height:64px;padding-top:env\(safe-area-inset-top\);padding-bottom:env\(safe-area-inset-bottom\)\}/);
  assert.match(css, /\.content\{padding-bottom:max\(20px,env\(safe-area-inset-bottom\)\)\}/);
});

test("short landscape viewport constrains drawer chrome and independently scrolls navigation", () => {
  assert.match(css, /\.sidebar nav\{min-height:0;overscroll-behavior:contain\}/);
  assert.match(css, /@media \(orientation:landscape\) and \(max-height:520px\)/);
  assert.match(css, /\.brand\{padding-bottom:10px\}/);
  assert.match(css, /\.tenant\{padding:8px;margin-bottom:8px\}/);
  assert.match(css, /\.country-list\{max-height:min\(45dvh,280px\)\}/);
});


test("short landscape constrains both compact and expanded country result lists", () => {
  const landscape = css.slice(css.lastIndexOf("@media (orientation:landscape) and (max-height:520px)"));
  assert.match(landscape, /\.country-list\{max-height:min\(45dvh,280px\)\}/);
  assert.match(landscape, /\.country-list\.expanded\{max-height:min\(45dvh,280px\);overflow-y:auto;overscroll-behavior:contain\}/);
});


test("mobile help-centre navigation closes the drawer after selecting the destination", () => {
  assert.match(app, /onClick=\{\(\)=>\{setArea\("Help & support"\);setMobile\(false\)\}\}/);
});


test("desktop breakpoint clears mobile drawer modal state after viewport resize", () => {
  assert.match(app, /if\(window\.innerWidth>760\) setMobile\(false\)/);
  assert.match(app, /window\.addEventListener\("resize",closeDrawerAtDesktopWidth\)/);
  assert.match(app, /window\.removeEventListener\("resize",closeDrawerAtDesktopWidth\)/);
});
