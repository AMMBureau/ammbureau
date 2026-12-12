import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app=readFileSync(new URL('../../src/App.tsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../../src/styles.css',import.meta.url),'utf8');
test('mobile navigation toggle exposes accessible name, expanded state and controlled landmark',()=>{
 assert.match(app,/aria-label=\{mobile\?'Close navigation menu':'Open navigation menu'\}/);
 assert.match(app,/aria-expanded=\{mobile\}/);
 assert.match(app,/aria-controls="primary-navigation"/);
 assert.match(app,/id="primary-navigation"/);
 assert.match(app,/<nav aria-label="Primary navigation">/);
});
test('navigation identifies the current page',()=>assert.match(app,/aria-current=\{page===n\.id\?'page':undefined\}/));
test('Escape closes the menu and restores focus',()=>{
 assert.match(app,/event\.key==='Escape'/);
 assert.match(app,/setMobile\(false\);mobileMenuButtonRef\.current\?\.focus\(\)/);
});
test('closed mobile navigation is hidden from keyboard and assistive technology',()=>{
 assert.match(css,/@media\(max-width:760px\)\{\.sidebar\{visibility:hidden\}\.sidebar\.open\{visibility:visible\}\}/);
});
