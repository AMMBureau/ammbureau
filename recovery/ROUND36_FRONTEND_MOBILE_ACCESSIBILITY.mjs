#!/usr/bin/env node
/** Fail-closed Round36 replay helper for the matching recovered AMMB frontend baseline. */
import { copyFile, readFile, writeFile } from 'node:fs/promises';
const appPath='src/App.tsx', cssPath='src/styles.css', packagePath='package.json';
let app=await readFile(appPath,'utf8'), css=await readFile(cssPath,'utf8');
const pkg=JSON.parse(await readFile(packagePath,'utf8'));
function replaceOnce(source,before,after,label){const n=source.split(before).length-1;if(n===0&&source.includes(after))return source;if(n!==1)throw new Error(`Refusing replay: expected one ${label}, found ${n}.`);return source.replace(before,after);}
app=replaceOnce(app,"import { useEffect, useState } from 'react';","import { useEffect, useRef, useState } from 'react';",'React hook import');
app=replaceOnce(app,"const [page,setPage]=useState<Page>('overview');const [mobile,setMobile]=useState(false);","const [page,setPage]=useState<Page>('overview');const [mobile,setMobile]=useState(false);const mobileMenuButtonRef=useRef<HTMLButtonElement>(null);",'mobile state');
app=replaceOnce(app," useEffect(()=>{api('/auth/me').then(d=>{setAccount(d.account);setProfile(d.profile);setProfileForm(d.profile||{});}).catch(()=>{}).finally(()=>setChecking(false));},[]);"," useEffect(()=>{api('/auth/me').then(d=>{setAccount(d.account);setProfile(d.profile);setProfileForm(d.profile||{});}).catch(()=>{}).finally(()=>setChecking(false));},[]);\n useEffect(()=>{if(!mobile)return;const onKeyDown=(event:KeyboardEvent)=>{if(event.key==='Escape'){setMobile(false);mobileMenuButtonRef.current?.focus();}};document.addEventListener('keydown',onKeyDown);return()=>document.removeEventListener('keydown',onKeyDown);},[mobile]);",'Escape/focus effect');
app=replaceOnce(app,'<aside className={`','<aside id="primary-navigation" className={`','sidebar id');
app=replaceOnce(app,'<div className="nav-caption">WORKSPACE</div>','<nav aria-label="Primary navigation"><div className="nav-caption">WORKSPACE</div>','navigation landmark opening');
app=replaceOnce(app,'<button key={n.id} className={`','<button key={n.id} type="button" aria-current={page===n.id?\'page\':undefined} className={`','current-page announcement');
app=replaceOnce(app,'</button>)}<div className="sidebar-bottom">','</button>)}</nav><div className="sidebar-bottom">','navigation landmark closing');
app=replaceOnce(app,'<button className="mobile-menu" onClick={()=>setMobile(!mobile)}><Menu/></button>','<button ref={mobileMenuButtonRef} type="button" className="mobile-menu" aria-label={mobile?\'Close navigation menu\':\'Open navigation menu\'} aria-expanded={mobile} aria-controls="primary-navigation" onClick={()=>setMobile(!mobile)}><Menu/></button>','accessible menu toggle');
if(!css.includes('Mobile navigation: keep closed off-canvas links'))css+='\n/* Mobile navigation: keep closed off-canvas links out of keyboard and assistive-technology navigation. */\n@media(max-width:760px){.sidebar{visibility:hidden}.sidebar.open{visibility:visible}}\n';
if(typeof pkg.scripts?.['test:offline']!=='string')throw new Error('Missing test:offline script.');
if(!pkg.scripts['test:offline'].includes('frontend-mobile-navigation-accessibility-tests.mjs')){pkg.scripts['test:offline']=pkg.scripts['test:offline'].replace('scripts/frontend-role-navigation-tests.mjs','scripts/frontend-role-navigation-tests.mjs scripts/frontend-mobile-navigation-accessibility-tests.mjs');if(!pkg.scripts['test:offline'].includes('frontend-mobile-navigation-accessibility-tests.mjs'))throw new Error('Expected role-navigation test insertion point not found.');}
await copyFile('recovery/ROUND36_FRONTEND_MOBILE_ACCESSIBILITY.test.mjs','scripts/frontend-mobile-navigation-accessibility-tests.mjs');\nawait writeFile(appPath,app);await writeFile(cssPath,css);await writeFile(packagePath,JSON.stringify(pkg,null,2)+'\n');
console.log('Round36 mobile navigation accessibility changes applied. Run npm run test:offline and npm run build.');
