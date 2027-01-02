import { useEffect, useMemo, useRef, useState } from "react";
import { filterNavigationItems, parseAreaHash } from "./navigation.mjs";
import { COUNTRIES, searchCountries } from "./countries.mjs";
import { readCountryPreferences, writeCountryPreferences } from "./discoveryPreferences.mjs";
import { Activity, Bell, BookOpen, CalendarDays, ChevronDown, CircleHelp, ClipboardCheck, Compass, FileText, HeartHandshake, Home, Layers, LayoutDashboard, LogOut, Menu, MessageCircle, Moon, Search, Settings, Shield, ShieldCheck, Sparkles, Users, Wallet, X } from "lucide-react";

type Area = "Overview"|"My profile"|"Discover"|"Introductions"|"Wali & family"|"Verification"|"Reports"|"Services"|"Chapters"|"Events"|"Notifications"|"MAC"|"MAD"|"Audit trail"|"Platform settings"|"Moderation"|"Help & support";
type NavItem = {label:Area; icon:typeof Home; group:string; roles?:string[]};
const nav:NavItem[]=[
 {label:"Overview",icon:LayoutDashboard,group:"Workspace"},
 {label:"My profile",icon:Users,group:"Marriage journey"},
 {label:"Discover",icon:Compass,group:"Marriage journey"},
 {label:"Introductions",icon:HeartHandshake,group:"Marriage journey"},
 {label:"Wali & family",icon:Users,group:"Marriage journey"},
 {label:"Verification",icon:ShieldCheck,group:"Marriage journey"},
 {label:"Reports",icon:FileText,group:"Marriage journey"},
 {label:"Services",icon:Layers,group:"Community"},
 {label:"Chapters",icon:Home,group:"Community"},
 {label:"Events",icon:CalendarDays,group:"Community"},
 {label:"Notifications",icon:Bell,group:"Workspace"},
 {label:"MAC",icon:Activity,group:"Administration",roles:["Super Admin","Admin"]},
 {label:"MAD",icon:ClipboardCheck,group:"Administration",roles:["Super Admin","Admin"]},
 {label:"Audit trail",icon:Shield,group:"Administration",roles:["Super Admin","Admin"]},
 {label:"Platform settings",icon:Settings,group:"Administration",roles:["Super Admin"]},
 {label:"Moderation",icon:ShieldCheck,group:"Administration",roles:["Super Admin","Admin"]},
 {label:"Help & support",icon:CircleHelp,group:"Workspace"}
];
const descriptions:Record<Area,string>={
 "Overview":"Your marriage journey, chapter activity and important next steps.",
 "My profile":"Manage the information you choose to share with prospective matches.",
 "Discover":"Explore eligible profiles using your preferences and chapter context.",
 "Introductions":"Review, respond to and manage marriage introductions.",
 "Wali & family":"Coordinate trusted family and Wali participation in your journey.",
 "Verification":"Track identity and profile verification requirements.",
 "Reports":"Review submitted reports and their status.",
 "Services":"Explore trusted community services and providers.",
 "Chapters":"Find and manage your local AMMB chapter.",
 "Events":"Discover community gatherings and marriage preparation events.",
 "Notifications":"Your account, introduction and chapter updates.",
 "MAC":"Manage access, roles and chapter administration.",
 "MAD":"Manage membership administration and service operations.",
 "Audit trail":"Review security-sensitive and administrative activity.",
 "Platform settings":"Configure platform-wide policies and tenant settings.",
 "Moderation":"Review reports, appeals and community safety cases.",
 "Help & support":"Get help with your account and AMMB services."
};
function readAreaFromHash():Area{
 return parseAreaHash(window.location.hash,nav.map(item=>item.label),"Overview");
}
function DiscoverCountryFilters({selectedCountries,setSelectedCountries}:{selectedCountries:string[];setSelectedCountries:React.Dispatch<React.SetStateAction<string[]>>}){
 const [countryQuery,setCountryQuery]=useState("");
 const [showAllCountries,setShowAllCountries]=useState(true);
 const visibleCountries=useMemo(()=>searchCountries(countryQuery),[countryQuery]);
 const toggleCountry=(code:string)=>{
  setSelectedCountries(current=>current.includes(code)?current.filter(item=>item!==code):[...current,code].sort());
 };
 return <section className="panel discover-panel" aria-labelledby="discover-country-heading">
  <div className="panel-title"><div><h3 id="discover-country-heading">Country preferences</h3><p>Choose countries or territories to preview as discovery preferences.</p></div><span className="soft-tag">{COUNTRIES.length} countries & territories</span></div>
  <div className="country-toolbar">
   <label className="country-search"><Search size={16}/><input type="search" value={countryQuery} onChange={event=>setCountryQuery(event.target.value)} placeholder="Search countries or ISO code…" aria-label="Search countries"/></label>
   <button type="button" className="secondary-btn" onClick={()=>setSelectedCountries([])} disabled={selectedCountries.length===0}>Any country / Clear</button>
   <button type="button" className="secondary-btn" onClick={()=>setShowAllCountries(value=>!value)} aria-expanded={showAllCountries} aria-controls="discover-country-results">{showAllCountries?"Show compact list":"Show all countries"}</button>
  </div>
  <p className="country-preview-note" role="note">Preview only: selections are saved in this browser and restored after reopening. They are not synced to your member profile or applied to live discovery.</p>
  <p className="country-selection" aria-live="polite">{selectedCountries.length===0?"Any country selected — no country restriction.":selectedCountries.length+" selected: "+selectedCountries.map(code=>COUNTRIES.find(country=>country.code===code)?.name??code).join(", ")}</p>
  {selectedCountries.length>0&&<div className="selected-country-list" role="group" aria-label="Selected countries and territories">{selectedCountries.map(code=><button type="button" className="selected-country-chip" key={code} onClick={()=>toggleCountry(code)} aria-label={"Remove "+(COUNTRIES.find(country=>country.code===code)?.name??code)}>{COUNTRIES.find(country=>country.code===code)?.name??code}<span aria-hidden="true"> ×</span></button>)}</div>}
  <p className="country-results-count" role="status" aria-live="polite">{visibleCountries.length} results out of {COUNTRIES.length} countries and territories. {showAllCountries?"The full catalogue is expanded below.":"Scroll within the compact list or expand it to see every result."}</p>
  <div id="discover-country-results" className={showAllCountries?"country-list expanded":"country-list"} role="region" aria-label="Country and territory results" aria-describedby="country-list-help" tabIndex={0}>
   {visibleCountries.map(country=><label className="country-option" key={country.code}><input type="checkbox" checked={selectedCountries.includes(country.code)} onChange={()=>toggleCountry(country.code)}/><span>{country.name}</span><small>{country.code}</small></label>)}
   {visibleCountries.length===0&&<p className="country-empty" role="status">No countries or territories match that search.</p>}
  </div>
  <p id="country-list-help" className="country-list-help">{showAllCountries?"All matching countries and territories are displayed. Focus the results region to browse with your keyboard.":"The compact results panel is independently scrollable. Focus it and use the arrow or Page Up/Page Down keys to browse."}</p>
  <p className="country-footnote">Country and territory values use assigned ISO 3166-1 alpha-2 codes. The list includes 195 sovereign-state baseline entries and additional territories, dependencies and special areas; politically sensitive designations follow the ISO code labels.</p>
 </section>;
}
function App(){
 const [area,setAreaState]=useState<Area>(readAreaFromHash),[role,setRole]=useState("User"),[mobile,setMobile]=useState(false),[dark,setDark]=useState(false),[query,setQuery]=useState("");
 const [selectedCountries,setSelectedCountries]=useState<string[]>(()=>readCountryPreferences());
 useEffect(()=>{writeCountryPreferences(selectedCountries);},[selectedCountries]);
 const menuButtonRef=useRef<HTMLButtonElement>(null);
 const sidebarRef=useRef<HTMLElement>(null);
 const closeMenuButtonRef=useRef<HTMLButtonElement>(null);
 const navSearchRef=useRef<HTMLInputElement>(null);
 const wasMobileOpen=useRef(false);
 const setArea=(next:Area)=>{
  setAreaState(next);
  const nextHash="#/"+encodeURIComponent(next);
  if(window.location.hash!==nextHash) window.history.pushState({area:next},"",nextHash);
 };
 useEffect(()=>{
  if(mobile&&!wasMobileOpen.current) closeMenuButtonRef.current?.focus();
  if(wasMobileOpen.current&&!mobile){
   const trigger=menuButtonRef.current;
   if(trigger&&trigger.getClientRects().length>0) trigger.focus();
   else document.getElementById("main-content")?.focus();
  }
  wasMobileOpen.current=mobile;
 },[mobile]);
 useEffect(()=>{
  if(!mobile) return;
  const containDrawerFocus=(event:KeyboardEvent)=>{
   if(event.key==="Escape"){
    event.preventDefault();
    setMobile(false);
    return;
   }
   if(event.key!=="Tab") return;
   const focusable=sidebarRef.current?.querySelectorAll<HTMLElement>(
    'button:not(:disabled), a[href], area[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [contenteditable="true"], audio[controls], video[controls], summary, [tabindex]:not([tabindex="-1"])'
   );
   const items=Array.from(focusable??[]).filter(item=>item.getClientRects().length>0&&!item.matches(":disabled")&&!item.closest("[inert], [aria-hidden='true']"));
   if(items.length===0){event.preventDefault();return;}
   const first=items[0],last=items[items.length-1],active=document.activeElement;
   if(event.shiftKey&&(active===first||!sidebarRef.current?.contains(active))){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&(active===last||!sidebarRef.current?.contains(active))){event.preventDefault();first.focus();}
  };
  window.addEventListener("keydown",containDrawerFocus);
  return ()=>window.removeEventListener("keydown",containDrawerFocus);
 },[mobile]);

 useEffect(()=>{
  if(!mobile) return;
  const root=document.documentElement;
  const body=document.body;
  const previousRootOverflow=root.style.overflow;
  const previousBodyOverflow=body.style.overflow;
  root.style.overflow="hidden";
  body.style.overflow="hidden";
  return ()=>{
   root.style.overflow=previousRootOverflow;
   body.style.overflow=previousBodyOverflow;
  };
 },[mobile]);
 useEffect(()=>{
  const closeDrawerAtDesktopWidth=()=>{
   if(window.innerWidth>760) setMobile(false);
  };
  window.addEventListener("resize",closeDrawerAtDesktopWidth);
  closeDrawerAtDesktopWidth();
  return ()=>window.removeEventListener("resize",closeDrawerAtDesktopWidth);
 },[]);
 useEffect(()=>{
  const syncFromLocation=()=>{
   setAreaState(readAreaFromHash());
  };
  window.addEventListener("popstate",syncFromLocation);
  window.addEventListener("hashchange",syncFromLocation);
  return ()=>{
   window.removeEventListener("popstate",syncFromLocation);
   window.removeEventListener("hashchange",syncFromLocation);
  };
 },[]);
 const visible=useMemo(()=>nav.filter(n=>!n.roles||n.roles.includes(role)),[role]);
 const [notice,setNotice]=useState("Preview mode only — live member and chapter services are not connected.");
 const [showNotice,setShowNotice]=useState(true);

 const stats=[["Profile","Not connected","Live member data will appear after API integration"],["Introductions","Not connected","Introduction service integration pending"],["Verification","Not connected","Verification service integration pending"],["Chapter activity","Not connected","Live chapter service integration pending"]];
 const filtered=filterNavigationItems(visible,query);
 const groups=[...new Set(filtered.map(n=>n.group))];
 return <div className={dark?"app dark":"app"}>
  <a className="skip-link" href="#main-content">Skip to main content</a>
  <aside ref={sidebarRef} className={mobile?"sidebar open":"sidebar"} role={mobile?"dialog":undefined} aria-modal={mobile?true:undefined} aria-label="Primary navigation">
   <div className="brand"><div className="brand-mark">A</div><div><strong>AMMB</strong><small>Marriage Bureau</small></div><button ref={closeMenuButtonRef} className="icon-btn close-nav" type="button" onClick={()=>setMobile(false)} aria-label="Close menu"><X size={18}/></button></div>
   <div className="tenant"><span className="tenant-dot"/><div><b>Preview workspace</b><small>Tenant context is not connected</small></div><ChevronDown size={15}/></div>
   <div className="nav-search"><Search size={16}/><input ref={navSearchRef} aria-label="Find a page" placeholder="Find a page..." value={query} onChange={e=>setQuery(e.target.value)}/>{query.length>0&&<button type="button" className="nav-search-clear" aria-label="Clear page search" onClick={()=>{setQuery("");navSearchRef.current?.focus();}}><X size={14}/></button>}</div>
   <nav id="primary-navigation" aria-label="Primary navigation">{groups.map(group=><section className="nav-group" key={group}><p>{group}</p>{filtered.filter(n=>n.group===group).map(n=><button key={n.label} type="button" aria-current={area===n.label?"page":undefined} className={area===n.label?"nav-link active":"nav-link"} onClick={()=>{setArea(n.label);setMobile(false)}}><n.icon size={17}/><span>{n.label}</span></button>)}</section>)}{filtered.length===0&&<p className="nav-empty" role="status">No pages match “{query}”.</p>}</nav>
   <div className="sidebar-bottom"><div className="secure-note"><ShieldCheck size={17}/><span><b>Security status</b><small>Live security services not connected.</small></span></div><button className="nav-link" onClick={()=>{setArea("Help & support");setMobile(false)}}><CircleHelp size={17}/>Help centre preview</button></div>
  </aside>
  {mobile&&<button className="scrim" type="button" aria-label="Close navigation" onClick={()=>setMobile(false)}/>}
  <main className="main" id="main-content" tabIndex={-1} inert={mobile} aria-hidden={mobile?true:undefined}>
   <header className="topbar"><div className="top-left"><button ref={menuButtonRef} className="icon-btn menu-btn" type="button" onClick={()=>setMobile(true)} aria-label="Open menu" aria-controls="primary-navigation" aria-expanded={mobile}><Menu/></button><span className="crumb">Workspace <b>/</b> {area}</span></div><div className="top-actions"><button className="icon-btn" type="button" aria-label="Toggle dark theme" aria-pressed={dark} onClick={()=>setDark(!dark)}><Moon size={18}/></button><button className="icon-btn notification-btn" aria-label="Notifications" onClick={()=>setArea("Notifications")}><Bell size={18}/></button><div className="user-chip"><div className="avatar">PV</div><div><b>Preview account</b><small>{role} preview</small></div><select aria-label="Preview role; changes navigation preview only and does not grant permissions" value={role} onChange={e=>setRole(e.target.value)}><option>User</option><option>Admin</option><option>Super Admin</option></select></div></div></header>
   <div className="content">
    <div className="page-heading"><div><div className="eyebrow">AFRICA MUSLIM MARRIAGE BUREAU</div><h1>{area}</h1><p>{descriptions[area]}</p></div><button className="primary-btn" onClick={()=>setArea("My profile")}><Sparkles size={16}/> Open profile</button></div>
    {showNotice&&<div className="notice" role="status" aria-live="polite"><Sparkles size={17}/><span>{notice}</span><button type="button" onClick={()=>setShowNotice(false)} aria-label="Dismiss"><X size={16}/></button></div>}
    {area==="Overview"?<>
     <div className="welcome"><div><span className="welcome-tag">AS-SALAMU ALAIKUM</span><h2>Your journey, guided with care.</h2><p>Take the next step towards a meaningful, family-supported introduction.</p><button className="light-btn" onClick={()=>setArea("My profile")}>Continue your profile <span>→</span></button></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="heart">♡</div></div></div>
     <div className="stat-grid">{stats.map(([label,value,sub])=><article className="stat-card" key={label}><span>{label}</span><strong>{value}</strong><small>{sub}</small></article>)}</div>
     <div className="section-grid"><section className="panel"><div className="panel-title"><div><h3>Your next steps</h3><p>A few actions to keep things moving.</p></div><span className="soft-tag">Suggested setup</span></div>{[["Complete your profile","Add your preferences and family details.","My profile"],["Review your verification","Check the status of your submitted information.","Verification"],["Explore introductions","See profiles shared with your chapter.","Introductions"]].map(([title,sub,target],i)=><button className="task" key={title} onClick={()=>setArea(target as Area)}><span className="task-number">{i+1}</span><span><b>{title}</b><small>{sub}</small></span><span className="arrow">→</span></button>)}</section><section className="panel"><div className="panel-title"><div><h3>Chapter updates</h3><p>Stay connected to your community.</p></div><CalendarDays size={19}/></div><div className="update"><span className="update-icon"><CalendarDays/></span><div><b>Live chapter updates are not connected</b><small>Events and announcements will appear after the chapter API is integrated.</small></div></div><button className="text-btn" onClick={()=>setArea("Events")}>Open events preview →</button></section></div>
    </>:area==="Discover"?<DiscoverCountryFilters selectedCountries={selectedCountries} setSelectedCountries={setSelectedCountries}/>:<section className="panel module-panel"><div className="module-icon"><Sparkles size={22}/></div><div><span className="eyebrow">AMMB WORKSPACE MODULE</span><h2>{area}</h2><p>{descriptions[area]}</p><div className="module-state"><span className="state-dot"/> Preview only · Live API integration pending</div><div className="module-actions"><button className="primary-btn" onClick={()=>setNotice(area+" is a navigation preview. No live member data is loaded.")}>Open preview</button><button className="secondary-btn" onClick={()=>setNotice("Support is not connected. No help request was submitted.")}>Support status</button></div></div></section>}
    <footer><span>© {new Date().getFullYear()} Africa Muslim Marriage Bureau</span><span>Privacy · Safeguarding · Terms</span></footer>
   </div>
  </main>
 </div>
}
export default App;
