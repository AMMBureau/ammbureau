import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
const app = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");

test("responsive shell has explicit narrow-phone, phone, tablet and desktop breakpoints", () => {
  for (const width of [380, 520, 760, 1050]) {
    assert.match(css, new RegExp("@media\\(max-width:" + width + "px\\)"), `missing ${width}px breakpoint`);
  }
  assert.match(css, /@media\(min-width:761px\) and \(max-width:1050px\)/);
  assert.match(css, /@media\(min-width:521px\) and \(max-width:760px\)/);
});

test("mobile shell prevents horizontal overflow and supports device safe areas", () => {
  assert.match(css, /html\{min-width:320px;overflow-x:hidden/);
  assert.match(css, /body,#root\{min-width:0;max-width:100%;overflow-x:clip\}/);
  assert.match(css, /env\(safe-area-inset-top\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /env\(safe-area-inset-left\)/);
  assert.match(css, /env\(safe-area-inset-right\)/);
});

test("touch controls retain a 44px minimum target on mobile", () => {
  assert.match(css, /@media\(max-width:760px\)[\s\S]*?min-height:44px/);
  assert.match(css, /\.icon-btn\{min-width:44px\}/);
});

test("reduced-motion preference disables nonessential animation and transitions", () => {
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)[\s\S]*?transition-duration:.01ms!important/);
  assert.match(css, /scroll-behavior:auto!important/);
});

test("mobile navigation has keyboard escape, focus containment and focus restoration", () => {
  assert.match(app, /if\(event\.key==="Escape"\)/);
  assert.match(app, /if\(event\.key!=="Tab"\) return/);
  assert.match(app, /closeMenuButtonRef\.current\?\.focus\(\)/);
  assert.match(app, /if\(trigger&&trigger\.getClientRects\(\)\.length>0\) trigger\.focus\(\)/);
  assert.match(app, /document\.getElementById\("main-content"\)\?\.focus\(\)/);
  assert.match(app, /inert=\{mobile\}/);
  assert.match(app, /aria-modal=\{mobile\?true:undefined\}/);
});

test("mobile navigation locks background scrolling and restores prior overflow values", () => {
  assert.match(app, /root\.style\.overflow="hidden"/);
  assert.match(app, /body\.style\.overflow="hidden"/);
  assert.match(app, /root\.style\.overflow=previousRootOverflow/);
  assert.match(app, /body\.style\.overflow=previousBodyOverflow/);
});

test("narrow viewport content can shrink and media cannot force page overflow", () => {
  assert.ok(css.includes("body,#root{min-width:0;max-width:100%;overflow-x:clip}"));
  assert.ok(css.includes(".content{width:100%;overflow-wrap:anywhere}"));
  assert.ok(css.includes(":where(img,svg,video,canvas){max-width:100%}"));
});

test("short landscape viewports keep the drawer scrollable and constrain dense country results", () => {
  assert.match(css, /\\.sidebar\\{[^}]*position:fixed;inset:0 auto 0 0/);
  assert.match(css, /\.sidebar nav\{min-height:0;overscroll-behavior:contain\}/);
  assert.match(css, /@media \(orientation:landscape\) and \(max-height:520px\)/);
  assert.match(css, /\.country-list\{max-height:min\(45dvh,280px\)\}/);
  assert.match(css, /\.sidebar\{padding-top:max\(10px,env\(safe-area-inset-top\)\);padding-bottom:max\(10px,env\(safe-area-inset-bottom\)\)\}/);
});


test("expanded country results remain bounded and independently scrollable in short landscape", () => {
  const landscape = css.slice(css.lastIndexOf("@media (orientation:landscape) and (max-height:520px)"));
  assert.match(landscape, /\.country-list\.expanded\{max-height:min\(45dvh,280px\);overflow-y:auto;overscroll-behavior:contain\}/);
});


test("resizing an open mobile drawer to desktop width closes the modal state", () => {
  assert.match(app, /const closeDrawerAtDesktopWidth=\(\)=>\{/);
  assert.match(app, /if\(window\.innerWidth>760\) setMobile\(false\)/);
  assert.match(app, /window\.addEventListener\("resize",closeDrawerAtDesktopWidth\)/);
  assert.match(app, /window\.removeEventListener\("resize",closeDrawerAtDesktopWidth\)/);
});


test("closing the mobile drawer restores focus to a visible trigger or the main content after desktop resize", () => {
  assert.match(app, /if\(trigger&&trigger\.getClientRects\(\)\.length>0\) trigger\.focus\(\)/);
  assert.match(app, /document\.getElementById\("main-content"\)\?\.focus\(\)/);
});


test("dynamic viewport sizing keeps the app and mobile drawer aligned with visible browser viewport", () => {
  assert.match(css, /@supports \(height:100dvh\)\{\s*\.app\{min-height:100dvh\}\s*@media\(max-width:760px\)\{\.sidebar\{height:100dvh;max-height:100dvh\}\}\s*\}/);
  assert.ok(css.indexOf("@supports (height:100dvh)") > css.indexOf(".app{min-height:100vh"));
  assert.match(css, /\.sidebar\{position:fixed;inset:0 auto 0 0/);
});
