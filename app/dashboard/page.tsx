"use client";
import {Fragment,useCallback,useEffect,useState} from "react";
import {gameLinks,examLinks} from "@/lib/content";
import {getTeacher,getSession,refreshSession,clearSession,saveTeacher,userIdFromToken} from "@/lib/session";
import {useLang} from "@/components/LanguageProvider";
import {LOCALES} from "@/lib/i18n";
import ResultDetail from "@/components/ResultDetail";
import ChallengeEditor from "@/components/ChallengeEditor";
import {isExam,isTaaruf,type ResultRecord} from "@/lib/results";
const SB_URL=process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const BASE="https://baraem-platform.vercel.app";
type Result=ResultRecord;
const gameTitle=(slug:string,t:(k:string)=>string)=>slug==="party"
  ?"🎉 "+t("party.resultTitle")
  :slug==="reminder"?"🔔 "+t("reminders.resultTitle")
  :slug==="friday"?"🕌 "+t("friday.resultTitle")
  :slug.startsWith("exam-")
  ?"📝 "+(examLinks.some(e=>e.slug===slug.slice(5))?t("exam."+slug.slice(5)):slug.startsWith("exam-custom")?t("examBuilder.customExam"):slug)
  :gameLinks.some(g=>g.slug===slug)?t("item."+slug+".t"):slug;
export default function Dashboard(){
  const {t,lang}=useLang();
  const [results,setResults]=useState<Result[]>([]);
  const [state,setState]=useState<"loading"|"ok"|"error"|"unconfigured">("loading");
  const [names,setNames]=useState<Record<string,string>>({});
  const [copied,setCopied]=useState("");
  const [openId,setOpenId]=useState("");
  const [teacher,setTeacher]=useState({email:"",name:"",surname:""});
  const [nameForm,setNameForm]=useState({name:"",surname:""});
  const [nameSaved,setNameSaved]=useState(false);
  useEffect(()=>{const th=getTeacher();setTeacher(th);
    const parts=th.name.trim().split(/\s+/);
    setNameForm({name:th.surname?parts.slice(0,-1).join(" ")||th.name:th.name,surname:th.surname||(parts.length>1?parts[parts.length-1]:"")});
  },[]);
  const load=useCallback(async()=>{
    if(!SB_URL||!SB_KEY){setState("unconfigured");return;}
    setState("loading");
    const fetchResults=(token:string)=>fetch(`${SB_URL}/rest/v1/results?select=*&order=created_at.desc&limit=50`,{headers:{apikey:SB_KEY,Authorization:`Bearer ${token}`}});
    async function attempt():Promise<Result[]>{
      let session=getSession();
      // Renew an expired/near-expiry access token before querying (RLS needs a valid authenticated JWT).
      if(session?.expires_at&&Date.now()/1000>session.expires_at-60)session=await refreshSession(SB_URL!,SB_KEY!)||session;
      let r=await fetchResults(session?.access_token||SB_KEY!);
      if(r.status===401&&session?.refresh_token){
        const renewed=await refreshSession(SB_URL!,SB_KEY!);
        if(renewed)r=await fetchResults(renewed.access_token);
        else{clearSession();window.location.href="/login";throw new Error("session");}
      }
      if(!r.ok)throw new Error(String(r.status));
      return r.json();
    }
    try{
      let all:Result[];
      try{all=await attempt();}
      catch(e){
        if(e instanceof Error&&e.message==="session")return;
        // إعادة محاولة تلقائية مرة واحدة قبل إظهار الخطأ (انقطاع لحظي/جلسة تُجدَّد)
        await new Promise(res=>setTimeout(res,900));
        all=await attempt();
      }
      const me=getTeacher().email;
      setResults(all.filter(x=>x.teacher_email?x.teacher_email.toLowerCase()===me:me==="nourhigazy354@gmail.com"));
      setState("ok");
    }catch{setState("error");}
  },[]);
  useEffect(()=>{load();},[load]);
  async function saveName(){
    const nm=nameForm.name.trim(),sn=nameForm.surname.trim();
    if(!nm||!sn)return;
    const full=[nm,sn].join(" ");
    saveTeacher(teacher.email,full,sn);
    setTeacher({...teacher,name:full,surname:sn});setNameSaved(true);
    const session=getSession();
    if(SB_URL&&SB_KEY&&session?.access_token){
      try{await fetch(`${SB_URL}/auth/v1/user`,{method:"PUT",
        headers:{apikey:SB_KEY,Authorization:`Bearer ${session.access_token}`,"Content-Type":"application/json"},
        body:JSON.stringify({data:{teacher_name:full,teacher_surname:sn,full_name:full,name:full}})});
        const uid=userIdFromToken(session.access_token);
        if(uid)await fetch(`${SB_URL}/rest/v1/profiles?on_conflict=id`,{method:"POST",
          headers:{apikey:SB_KEY,Authorization:`Bearer ${session.access_token}`,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates"},
          body:JSON.stringify({id:uid,email:teacher.email,display_name:full,first_name:nm,surname:sn,role:"teacher"})});
      }catch{}
    }
  }
  async function copy(link:string){
    try{await navigator.clipboard.writeText(link);}catch{
      const t=document.createElement("textarea");t.value=link;document.body.appendChild(t);t.select();document.execCommand("copy");t.remove();}
    setCopied(link);setTimeout(()=>setCopied(""),2500);
  }
  return <main className="wrap">
    <h1>{t("dash.title")}</h1>
    {teacher.name&&<p className="sub" style={{fontSize:21}}>{t("dash.hello",{name:teacher.name})}</p>}
    <div className="note" style={{borderColor:teacher.surname?"":"#f59e0b"}}>
      <p style={{fontSize:19,lineHeight:1.9,margin:"0 0 8px"}}><b>{t("dash.settingsTitle")}</b> {t("dash.settingsHint")}</p>
      {!teacher.surname&&<p role="alert" style={{color:"#b45309",fontWeight:900,margin:"0 0 10px"}}>{t("dash.nameMissing")}</p>}
      <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
        <input value={nameForm.name} onChange={e=>{setNameForm({...nameForm,name:e.target.value});setNameSaved(false);}} placeholder={t("login.teacherName")} aria-label={t("login.teacherName")} style={{flex:"1 1 160px",fontSize:17,padding:10,borderRadius:12,border:"2px solid #14b8a6",fontFamily:"inherit",textAlign:"center"}}/>
        <input value={nameForm.surname} onChange={e=>{setNameForm({...nameForm,surname:e.target.value});setNameSaved(false);}} placeholder={t("login.teacherSurname")} aria-label={t("login.teacherSurname")} style={{flex:"1 1 160px",fontSize:17,padding:10,borderRadius:12,border:"2px solid #14b8a6",fontFamily:"inherit",textAlign:"center"}}/>
        <button className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit",fontSize:17}} onClick={saveName}>{t("dash.saveName")}</button>
      </div>
      {nameSaved&&<p role="status" style={{color:"#0f766e",fontWeight:900,margin:"10px 0 0"}}>{t("dash.nameSaved")}</p>}
    </div>
    <div className="note">
      <p style={{fontSize:19,lineHeight:1.9}}><b>{t("dash.how")}</b> {t("dash.howText")}</p>
    </div>
    <h2>{t("dash.gameLinks")}</h2>
    <div className="grid">{gameLinks.map(g=>{
      const name=(names[g.slug]||"").trim();
      const q=new URLSearchParams();if(name)q.set("name",name);if(teacher.email)q.set("t",teacher.email);if(teacher.name)q.set("tn",teacher.name);
      const link=`${BASE}/play/${g.slug}${q.toString()?`?${q}`:""}`;
      return <div key={g.slug} className="card">
        <h3>{t("item."+g.slug+".t")}</h3>
        <input value={names[g.slug]||""} onChange={e=>setNames({...names,[g.slug]:e.target.value})} placeholder={t("dash.studentName")} aria-label={t("dash.studentName")} style={{width:"100%",fontSize:17,padding:10,borderRadius:12,border:"2px solid #14b8a6",fontFamily:"inherit",textAlign:"center"}}/>
        <p dir="ltr" style={{fontSize:13,wordBreak:"break-all",color:"#6b5b3e"}}>{link}</p>
        <button className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit",fontSize:17}} onClick={()=>copy(link)}>{copied===link?t("dash.copied"):t("dash.copy")}</button>
        {" "}<a className="btn" style={{background:"#d97706"}} href={`/play/${g.slug}${q.toString()?`?${q}`:""}`} target="_blank" rel="noreferrer">{t("dash.preview")}</a>
      </div>;})}
    </div>
    <ChallengeEditor/>
    <h2 style={{marginTop:40}}>{t("dash.examLinks")}</h2>
    <p className="sub">{t("dash.examSub")}</p>
    <div className="grid">{examLinks.map(e=>{
      const key="exam-"+e.slug;
      const name=(names[key]||"").trim();
      const q=new URLSearchParams();if(name)q.set("name",name);if(teacher.email)q.set("t",teacher.email);if(teacher.name)q.set("tn",teacher.name);
      const link=`${BASE}/exam/${e.slug}${q.toString()?`?${q}`:""}`;
      return <div key={e.slug} className="card">
        <h3>{t("exam."+e.slug)}</h3>
        <input value={names[key]||""} onChange={ev=>setNames({...names,[key]:ev.target.value})} placeholder={t("dash.studentName")} aria-label={t("dash.studentName")} style={{width:"100%",fontSize:17,padding:10,borderRadius:12,border:"2px solid #14b8a6",fontFamily:"inherit",textAlign:"center"}}/>
        <p dir="ltr" style={{fontSize:13,wordBreak:"break-all",color:"#6b5b3e"}}>{link}</p>
        <button className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit",fontSize:17}} onClick={()=>copy(link)}>{copied===link?t("dash.copied"):t("dash.copy")}</button>
        {" "}<a className="btn" style={{background:"#d97706"}} href={`/exam/${e.slug}${q.toString()?`?${q}`:""}`} target="_blank" rel="noreferrer">{t("dash.preview")}</a>
      </div>;})}
    </div>
    <h2 style={{marginTop:40}}>{t("dash.results")} <button className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit"}} onClick={load}>{t("dash.refresh")}</button></h2>
    {state==="loading"&&<p className="sub">{t("dash.loading")}</p>}
    {state==="unconfigured"&&<p className="sub">{t("dash.unconfigured")}</p>}
    {state==="error"&&<p className="sub">{t("dash.error")} <button className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit"}} onClick={load}>{t("dash.refresh")}</button></p>}
    {state==="ok"&&results.length===0&&<p className="sub">{t("dash.empty")}</p>}
    {state==="ok"&&results.length>0&&<div style={{overflowX:"auto"}}><table style={{width:"100%",minWidth:580,borderCollapse:"collapse",background:"#fff",borderRadius:16}}>
      <thead><tr>{[t("dash.colName"),t("dash.colGame"),t("dash.colScore"),t("dash.colTime")].map(h=><th key={h} style={{padding:14,background:"#ccfbf1",color:"#0f766e",fontSize:18}}>{h}</th>)}</tr></thead>
      <tbody>{results.map(r=>{
        const open=openId===r.id;
        const corrected=!!r.corrected_at;
        const openLabel=isExam(r.game_slug)?t("dash.tapCorrect"):isTaaruf(r.game_slug)?t("dash.tapRead"):t("dash.tapView");
        return <Fragment key={r.id}>
        <tr onClick={()=>setOpenId(open?"":r.id)}
          style={{borderTop:"1px solid #f0d9a8",textAlign:"center",cursor:"pointer",background:open?"#ecfdf5":"transparent"}}>
          <td style={{padding:12,fontWeight:900}}>{r.student_name}</td>
          <td style={{padding:12}}>{gameTitle(r.game_slug,t)}
            {corrected&&<span style={{display:"inline-block",marginInlineStart:8,background:"#bbf7d0",color:"#065f46",borderRadius:999,padding:"2px 10px",fontSize:14,fontWeight:900}}>{t("dash.corrected")}</span>}
            <span style={{display:"inline-block",marginInlineStart:8,background:"#0f766e",color:"#fff",borderRadius:999,padding:"3px 12px",fontSize:14,fontWeight:900,whiteSpace:"nowrap"}}>{open?"🔼":openLabel+" 🔽"}</span>
          </td>
          <td style={{padding:12}}>{r.grade?`${t("dash.finalGrade")}: ${r.grade}`:t("dash.scoreOf",{score:r.total>0?Math.min(r.score,r.total):r.score,total:r.total})}</td>
          <td style={{padding:12}}>{new Date(r.created_at).toLocaleString(LOCALES[lang],{dateStyle:"medium",timeStyle:"short"})}</td>
        </tr>
        {open&&<tr key={r.id+"-a"} style={{background:"#fffdf7"}}>
          <td colSpan={4} style={{padding:"8px 18px 18px"}}>
            <ResultDetail key={r.id} result={r} title={gameTitle(r.game_slug,t)}
              onUpdated={patch=>setResults(prev=>prev.map(x=>x.id===r.id?{...x,...patch}:x))}/>
          </td>
        </tr>}
        </Fragment>;})}
</tbody></table></div>}
  </main>;
}
