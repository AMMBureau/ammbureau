import { useMemo, useState } from "react";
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
function App(){
 const [area,setArea]=useState<Area>("Overview"),[role,setRole]=useState("User"),[mobile,setMobile]=useState(false),[dark,setDark]=useState(false),[query,setQuery]=useState("");
 const visible=useMemo(()=>nav.filter(n=>!n.roles||n.roles.includes(role)),[role]);
 const groups=[...new Set(visible.map(n=>n.group))];
 const [notice,setNotice]=useState("Welcome to your AMMB workspace.");
 const [showNotice,setShowNotice]=useState(true);
 const [demo,setDemo]=useState(true);
 const stats=[["Profile completion","72%","Complete your remaining profile details"],["Introductions","4","2 awaiting your response"],["Verification","In review","Identity review status"],["Chapter activity","3 updates","New community announcements"]];
 const filtered=visible.filter(n=>n.label.toLowerCase().includes(query.toLowerCase()));
 return <div className={dark?"app dark":"app"}>
  <aside className={mobile?"sidebar open":"sidebar"}>
   <div className="brand"><div className="brand-mark">A</div><div><strong>AMMB</strong><small>Marriage Bureau</small></div><button className="icon-btn close-nav" onClick={()=>setMobile(false)} aria-label="Close menu"><X size={18}/></button></div>
   <div className="tenant"><span className="tenant-dot"/><div><b>Africa workspace</b><small>Multi-tenant environment</small></div><ChevronDown size={15}/></div>
   <div className="nav-search"><Search size={16}/><input aria-label="Find a page" placeholder="Find a page..." value={query} onChange={e=>setQuery(e.target.value)}/></div>
   <nav>{groups.map(group=><section className="nav-group" key={group}><p>{group}</p>{filtered.filter(n=>n.group===group).map(n=><button key={n.label} className={area===n.label?"nav-link active":"nav-link"} onClick={()=>{setArea(n.label);setMobile(false)}}><n.icon size={17}/><span>{n.label}</span>{n.label==="Notifications"&&<i>3</i>}</button>)}</section>)}</nav>
   <div className="sidebar-bottom"><div className="secure-note"><ShieldCheck size={17}/><span><b>Privacy first</b><small>Your information stays protected.</small></span></div><button className="nav-link"><CircleHelp size={17}/>Help centre</button></div>
  </aside>
  {mobile&&<button className="scrim" aria-label="Close navigation" onClick={()=>setMobile(false)}/>}
  <main className="main">
   <header className="topbar"><div className="top-left"><button className="icon-btn menu-btn" onClick={()=>setMobile(true)} aria-label="Open menu"><Menu/></button><span className="crumb">Workspace <b>/</b> {area}</span></div><div className="top-actions"><button className="icon-btn" aria-label="Toggle theme" onClick={()=>setDark(!dark)}><Moon size={18}/></button><button className="icon-btn notification-btn" aria-label="Notifications" onClick={()=>setArea("Notifications")}><Bell size={18}/><i/></button><div className="user-chip"><div className="avatar">AM</div><div><b>AMMB Member</b><small>{role}</small></div><select aria-label="Preview role" value={role} onChange={e=>setRole(e.target.value)}><option>User</option><option>Admin</option><option>Super Admin</option></select></div></div></header>
   <div className="content">
    <div className="page-heading"><div><div className="eyebrow">AFRICA MUSLIM MARRIAGE BUREAU</div><h1>{area}</h1><p>{descriptions[area]}</p></div><button className="primary-btn" onClick={()=>setNotice("Your next-step checklist is ready to review.")}><Sparkles size={16}/> View next steps</button></div>
    {showNotice&&<div className="notice"><Sparkles size={17}/><span>{notice}</span><button onClick={()=>setShowNotice(false)} aria-label="Dismiss"><X size={16}/></button></div>}
    {area==="Overview"?<>
     <div className="welcome"><div><span className="welcome-tag">AS-SALAMU ALAIKUM</span><h2>Your journey, guided with care.</h2><p>Take the next step towards a meaningful, family-supported introduction.</p><button className="light-btn" onClick={()=>setArea("My profile")}>Continue your profile <span>→</span></button></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="heart">♡</div></div></div>
     <div className="stat-grid">{stats.map(([label,value,sub])=><article className="stat-card" key={label}><span>{label}</span><strong>{value}</strong><small>{sub}</small></article>)}</div>
     <div className="section-grid"><section className="panel"><div className="panel-title"><div><h3>Your next steps</h3><p>A few actions to keep things moving.</p></div><span className="soft-tag">2 remaining</span></div>{[["Complete your profile","Add your preferences and family details.","My profile"],["Review your verification","Check the status of your submitted information.","Verification"],["Explore introductions","See profiles shared with your chapter.","Introductions"]].map(([title,sub,target],i)=><button className="task" key={title} onClick={()=>setArea(target as Area)}><span className="task-number">{i+1}</span><span><b>{title}</b><small>{sub}</small></span><span className="arrow">→</span></button>)}</section><section className="panel"><div className="panel-title"><div><h3>Chapter updates</h3><p>Stay connected to your community.</p></div><CalendarDays size={19}/></div><div className="update"><span className="update-icon"><CalendarDays/></span><div><b>Marriage preparation workshop</b><small>Community event · Details to be confirmed by your chapter</small></div></div><div className="update"><span className="update-icon"><BookOpen/></span><div><b>Guidance for families</b><small>New resources in the AMMB help centre</small></div></div><button className="text-btn" onClick={()=>setArea("Events")}>Explore community events →</button></section></div>
    </>:<section className="panel module-panel"><div className="module-icon"><Sparkles size={22}/></div><div><span className="eyebrow">AMMB WORKSPACE MODULE</span><h2>{area}</h2><p>{descriptions[area]}</p><div className="module-state"><span className="state-dot"/> Frontend workspace connected · Live service integration must be verified</div><div className="module-actions"><button className="primary-btn" onClick={()=>setNotice(area+" workspace opened. Connect and verify the corresponding API service before handling live member data.")}>Open workspace</button><button className="secondary-btn" onClick={()=>setNotice("Help request prepared for "+area+". Configure the support service to submit it.")}>Get module help</button></div></div></section>}
    <footer><span>© {new Date().getFullYear()} Africa Muslim Marriage Bureau</span><span>Privacy · Safeguarding · Terms</span></footer>
   </div>
  </main>
 </div>
}
export default App;
