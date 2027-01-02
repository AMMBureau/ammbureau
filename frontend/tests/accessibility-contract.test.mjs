import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const app=fs.readFileSync(path.join(root,'src/App.tsx'),'utf8');
const css=fs.readFileSync(path.join(root,'src/styles.css'),'utf8');
test('workspace provides a skip link and a focusable main landmark',()=>{
 assert.match(app,/className="skip-link" href="#main-content"/);
 assert.match(app,/id="main-content" tabIndex=\{-1\}/);
});
test('primary navigation exposes its landmark and current page',()=>{
 assert.match(app,/aria-label="Primary navigation"/);
 assert.match(app,/aria-current=\{area===n\.label\?"page":undefined\}/);
});
test('navigation search announces when no pages match',()=>{
 assert.match(app,/filtered\.length===0&&<p className="nav-empty" role="status">No pages match/);
});
test('keyboard focus is visibly indicated',()=>{
 assert.match(css,/:where\(button,a,input,select\):focus-visible/);
});

test('preview shell does not load third-party web fonts',()=>{
 assert.doesNotMatch(css,/@import\s+url\(/i);
 assert.doesNotMatch(css,/fonts\.googleapis\.com|fonts\.gstatic\.com/i);
});

test('mobile drawer moves focus inside, contains Tab navigation, and restores trigger focus',()=>{
 assert.match(app,/if\(mobile&&!wasMobileOpen\.current\) closeMenuButtonRef\.current\?\.focus\(\)/);
 assert.match(app,/if\(wasMobileOpen\.current&&!mobile\)\{[\s\S]*?trigger&&trigger\.getClientRects\(\)\.length>0[\s\S]*?document\.getElementById\("main-content"\)\?\.focus\(\)/);
 assert.match(app,/if\(event\.shiftKey&&\(active===first\|\|!sidebarRef\.current\?\.contains\(active\)\)\)/);
 assert.match(app,/else if\(!event\.shiftKey&&\(active===last\|\|!sidebarRef\.current\?\.contains\(active\)\)\)/);
 assert.match(app,/event\.key==="Escape"/);
});


test('country preferences clearly disclose that they are preview-only and not applied to live discovery',()=>{
 assert.match(app,/preview as discovery preferences/);
 assert.match(app,/Preview only: selections are saved in this browser and restored after reopening/);
 assert.match(app,/not synced to your member profile or applied to live discovery/);
});

test('preview role selector explicitly cannot grant permissions',()=>{
 assert.match(app,/Preview role; changes navigation preview only and does not grant permissions/);
});

test('selected country preferences expose individually labelled removal controls',()=>{
 assert.match(app,/className="selected-country-list" role="group" aria-label="Selected countries and territories"/);
 assert.match(app,/aria-label=\{"Remove "\+\(COUNTRIES\.find\(country=>country\.code===code\)\?\.name\?\?code\)\}/);
 assert.match(app,/onClick=\{\(\)=>toggleCountry\(code\)\}/);
 assert.match(css,/\.selected-country-chip:focus-visible|:where\(button,a,input,select\):focus-visible/);
});

test('country selections survive navigating away from and back to Discover during the app session',()=>{
 assert.match(app,/function DiscoverCountryFilters\(\{selectedCountries,setSelectedCountries\}/);
 assert.match(app,/const \[selectedCountries,setSelectedCountries\]=useState<string\[]>\(\(\)=>readCountryPreferences\(\)\)/);
 assert.match(app,/writeCountryPreferences\(selectedCountries\)/);
 assert.match(app,/DiscoverCountryFilters selectedCountries=\{selectedCountries\} setSelectedCountries=\{setSelectedCountries\}/);
});

test("navigation search exposes a labelled clear action and restores input focus",()=>{
 assert.match(app,/ref=\{navSearchRef\} aria-label="Find a page"/);
 assert.match(app,/aria-label="Clear page search"/);
 assert.match(app,/setQuery\("".*navSearchRef\.current\?\.focus\(\)/);
 assert.match(css,/\.nav-search-clear: hover|\.nav-search-clear:hover/);
});

test('mobile navigation exposes a named modal dialog and a reachable close control',()=>{
 assert.match(app,/role=\{mobile\?"dialog":undefined\}/);
 assert.match(app,/aria-modal=\{mobile\?true:undefined\}/);
 assert.match(app,/aria-label="Primary navigation"/);
 assert.match(app,/ref=\{closeMenuButtonRef\}/);
 assert.match(app,/aria-label="Close menu"/);
 assert.match(app,/aria-label="Open menu" aria-controls="primary-navigation" aria-expanded=\{mobile\}/);
 assert.match(app,/className="scrim" type="button" aria-label="Close navigation"/);
});

test('opening the mobile modal makes the background main landmark inert and hidden from assistive technology',()=>{
 assert.match(app,/main className="main" id="main-content" tabIndex=\{-1\} inert=\{mobile\} aria-hidden=\{mobile\?true:undefined\}/);
});


test('mobile focus containment includes native and editable focus targets while excluding disabled, inert and hidden content',()=>{
 assert.match(app,/'button:not\(:disabled\), a\[href\], area\[href\], input:not\(:disabled\), select:not\(:disabled\), textarea:not\(:disabled\), \[contenteditable="true"\], audio\[controls\], video\[controls\], summary, \[tabindex\]:not\(\[tabindex="-1"\]\)'/);
 assert.match(app,/item\.getClientRects\(\)\.length>0&&!item\.matches\(":disabled"\)&&!item\.closest\("\[inert\], \[aria-hidden='true'\]"\)/);
});
