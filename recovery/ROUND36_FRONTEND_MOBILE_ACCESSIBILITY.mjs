#!/usr/bin/env node
/**
 * Round36 replay helper.
 * Run from the recovered AMMB frontend repository root:
 *   node recovery/ROUND36_FRONTEND_MOBILE_ACCESSIBILITY.mjs
 * This intentionally fails closed if the expected Round35 source baseline differs.
 */
import { readFile, writeFile } from 'node:fs/promises';

const appPath = 'src/App.tsx';
const cssPath = 'src/styles.css';
const packagePath = 'package.json';
let app = await readFile(appPath, 'utf8');
let css = await readFile(cssPath, 'utf8');
const pkg = JSON.parse(await readFile(packagePath, 'utf8'));

function replaceOnce(source, before, after, label) {
  const count = source.split(before).length - 1;
  if (count === 0 && source.includes(after)) return source;
  if (count !== 1) throw new Error(`Refusing Round36 replay: expected exactly one ${label}; found ${count}.`);
  return source.replace(before, after);
}

app = replaceOnce(app,
  "import { useEffect, useState } from 'react';",
  "import { useEffect, useRef, useState } from 'react';", 'React hook import');
app = replaceOnce(app,
  "const [page,setPage]=useState<Page>('overview');const [mobile,setMobile]=useState(false);",
  "const [page,setPage]=useState<Page>('overview');const [mobile,setMobile]=useState(false);const mobileMenuButtonRef=useRef<HTMLButtonElement>(null);",
  'mobile menu state declaration');
app = replaceOnce(app,
  " useEffect(()=>{api('/auth/me').then(d=>{setAccount(d.account);setProfile(d.profile);setProfileForm(d.profile||{});}).catch(()=>{}).finally(()=>setChecking(false));},[]);",
  " useEffect(()=>{api('/auth/me').then(d=>{setAccount(d.account);setProfile(d.profile);setProfileForm(d.profile||{});}).catch(()=>{}).finally(()=>setChecking(false));},[]);\n useEffect(()=>{if(!mobile)return;const onKeyDown=(event:KeyboardEvent)=>{if(event.key==='Escape'){setMobile(false);mobileMenuButtonRef.current?.focus();}};document.addEventListener('keydown',onKeyDown);return()=>document.removeEventListener('keydown',onKeyDown);},[mobile]);",
  'mobile Escape/focus effect');
app = replaceOnce(app,
  '<aside className={`sidebar ${mobile?\'open\':\'\'}\'}>',
  '<aside id="primary-navigation" className={`sidebar ${mobile?\'open\':\'\'}\'}>',
  'sidebar id');
app = replaceOnce(app,
  '<div className="nav-caption">WORKSPACE</div>{visibleNav.map(n=><button key={n.id} className={`nav-item ${page===n.id?\'active\':\'\'}\'} onClick={()=>go(n.id)}><n.icon size={18}/><span>{n.label}</span></button>)}',
  '<nav aria-label="Primary navigation"><div className="nav-caption">WORKSPACE</div>{visibleNav.map(n=><button key={n.id} type="button" aria-current={page===n.id?\'page\':undefined} className={`nav-item ${page===n.id?\'active\':\'\'}\'} onClick={()=>go(n.id)}><n.icon size={18}/><span>{n.label}</span></button>)}</nav>',
  'navigation landmark and current-page state');
app = replaceOnce(app,
  '<button className="mobile-menu" onClick={()=>setMobile(!mobile)}><Menu/></button>',
  '<button ref={mobileMenuButtonRef} type="button" className="mobile-menu" aria-label={mobile?\'Close navigation menu\':\'Open navigation menu\'} aria-expanded={mobile} aria-controls="primary-navigation" onClick={()=>setMobile(!mobile)}><Menu/></button>',
  'accessible mobile menu toggle');

const mobileCss = '\n/* Mobile navigation: keep closed off-canvas links out of keyboard and assistive-technology navigation. */\n@media(max-width:760px){.sidebar{visibility:hidden}.sidebar.open{visibility:visible}}\n';
if (!css.includes('Mobile navigation: keep closed off-canvas links')) css += mobileCss;

pkg.scripts ??= {};
if (typeof pkg.scripts['test:offline'] !== 'string') throw new Error('Refusing Round36 replay: test:offline script is missing.');
if (!pkg.scripts['test:offline'].includes('frontend-mobile-navigation-accessibility-tests.mjs')) {
  pkg.scripts['test:offline'] = pkg.scripts['test:offline'].replace(
    'scripts/frontend-role-navigation-tests.mjs',
    'scripts/frontend-role-navigation-tests.mjs scripts/frontend-mobile-navigation-accessibility-tests.mjs'
  );
  if (!pkg.scripts['test:offline'].includes('frontend-mobile-navigation-accessibility-tests.mjs')) {
    throw new Error('Refusing Round36 replay: could not find expected frontend role test insertion point.');
  }
}

await writeFile(appPath, app);
await writeFile(cssPath, css);
await writeFile(packagePath, JSON.stringify(pkg, null, 2) + '\n');
console.log('Round36 mobile navigation accessibility changes applied. Run npm run test:offline and npm run build.');
