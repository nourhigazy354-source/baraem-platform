"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import LogoutButton from "./LogoutButton";
import LanguageSwitcher from "./LanguageSwitcher";
import InstallButton from "./InstallButton";
import {useLang} from "./LanguageProvider";
import {TEACHER_KEY,getSession} from "@/lib/session";

const nav:[string,string,string][]=[
  ["nav.home","/","🏠"],["nav.dashboard","/dashboard","📊"],["nav.games","/games","🎮"],
  ["nav.questions","/questions","❓"],["nav.cards","/cards","🎴"],["nav.parties","/parties","🎉"],
  ["nav.reminders","/reminders","🔔"],["nav.friday","/friday","🕌"],
];

export default function Header(){
  const {t,lang}=useLang();
  const path=usePathname();
  const [open,setOpen]=useState(false);
  const [teacher,setTeacher]=useState("");
  // The ☰ menu (all sections + logout) exists only after sign-in.
  const [authed,setAuthed]=useState(false);
  const rtl=lang==="ar";

  useEffect(()=>{setOpen(false);setAuthed(Boolean(getSession()));},[path]);
  useEffect(()=>{
    try{setTeacher(String(JSON.parse(localStorage.getItem(TEACHER_KEY)||"{}").name||""));}catch{}
  },[]);
  useEffect(()=>{
    if(!open)return;
    const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};
    document.addEventListener("keydown",onKey);
    document.body.style.overflow="hidden";
    return ()=>{document.removeEventListener("keydown",onKey);document.body.style.overflow="";};
  },[open]);

  // dir=ltr on the bar only: ☰ stays at the physical top-right in every language, as Nour asked.
  return <><header className="header" dir="ltr" style={{flexWrap:"nowrap"}}>
    <Link href="/" className="brand" dir="ltr" style={{minWidth:0}}>
      <img src="/baraem-itkan-logo.png" alt="براعم إتقان" style={{height:52,width:"auto",objectFit:"contain",flexShrink:0}}/>
      <span style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{t("brand")}<small>{t("brandSub")}</small></span>
    </Link>
    {authed&&<button type="button" aria-label={t("menu.open")} aria-expanded={open} aria-controls="site-menu"
      onClick={()=>setOpen(true)}
      style={{marginLeft:"auto",flexShrink:0,width:48,height:48,borderRadius:14,cursor:"pointer",
        background:"#fef3c7",border:"2px solid var(--line)",color:"var(--teal)",fontSize:24,lineHeight:1,fontWeight:900}}>
      ☰
    </button>}
  </header>

    {authed&&open&&<div aria-hidden onClick={()=>setOpen(false)}
      style={{position:"fixed",inset:0,background:"#1e3a3766",zIndex:60}}/>}
    {authed&&<aside id="site-menu" role="dialog" aria-modal="true" aria-label={t("menu.title")} aria-hidden={!open}
      dir={rtl?"rtl":"ltr"}
      style={{position:"fixed",top:0,bottom:0,right:0,zIndex:61,width:"min(320px,86vw)",
        background:"#fffdf7",borderLeft:"2px solid var(--line)",boxShadow:"-12px 0 32px #00000026",
        padding:"16px 16px calc(20px + env(safe-area-inset-bottom))",overflowY:"auto",
        transform:open?"translateX(0)":"translateX(105%)",transition:"transform .25s ease",
        visibility:open?"visible":"hidden"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
        <img src="/baraem-itkan-logo.png" alt="" style={{height:44,width:"auto",objectFit:"contain"}}/>
        <div style={{minWidth:0}}>
          <div style={{fontWeight:900,color:"var(--teal)",fontSize:18,lineHeight:1.3}}>{t("menu.title")}</div>
          {teacher&&<div style={{color:"var(--muted)",fontSize:14,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{teacher}</div>}
        </div>
        <button type="button" aria-label={t("menu.close")} onClick={()=>setOpen(false)}
          style={{marginInlineStart:"auto",flexShrink:0,width:44,height:44,borderRadius:999,cursor:"pointer",
            background:"#fff",border:"2px solid var(--line)",color:"var(--ink)",fontSize:18,lineHeight:1}}>✕</button>
      </div>
      <nav aria-label={t("menu.title")} style={{flexDirection:"column",alignItems:"stretch",gap:6,marginTop:10}}>
        {nav.map(([k,h,icon])=>{
          const active=h==="/"?path==="/":path?.startsWith(h);
          return <Link key={h} href={h} onClick={()=>setOpen(false)} aria-current={active?"page":undefined}
            style={{justifyContent:"flex-start",gap:10,fontSize:17,padding:"12px 16px",
              background:active?"#99f6e4":"#fef3c7",color:active?"#134e4a":"var(--ink)"}}>
            <span aria-hidden="true">{icon}</span>{t(k)}
          </Link>;
        })}
      </nav>
      <div style={{display:"flex",flexDirection:"column",gap:10,marginTop:16,paddingTop:16,borderTop:"2px solid var(--line)"}}>
        <LanguageSwitcher/>
        <InstallButton variant="menu"/>
        <LogoutButton/>
      </div>
    </aside>}
  </>;
}
