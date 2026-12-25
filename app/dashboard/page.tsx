"use client";
import {Fragment,useCallback,useEffect,useState} from "react";
import {gameLinks,examLinks} from "@/lib/content";
import {getTeacher,getSession,refreshSession,clearSession} from "@/lib/session";
const SB_URL=process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const BASE="https://baraem-platform.vercel.app";
type Answer={q:string;given:string;correct:string;type?:string};
type Result={id:string;student_name:string;game_slug:string;score:number;total:number;created_at:string;answers?:Answer[]|null;teacher_email?:string|null};
const gameTitle=(slug:string)=>slug.startsWith("exam-")
  ?"📝 "+(examLinks.find(e=>e.slug===slug.slice(5))?.title||slug)
  :gameLinks.find(g=>g.slug===slug)?.title||slug;
export default function Dashboard(){
  const [results,setResults]=useState<Result[]>([]);
  const [state,setState]=useState<"loading"|"ok"|"error"|"unconfigured">("loading");
  const [names,setNames]=useState<Record<string,string>>({});
  const [copied,setCopied]=useState("");
  const [openId,setOpenId]=useState("");
  const [teacher,setTeacher]=useState({email:"",name:""});
  useEffect(()=>{setTeacher(getTeacher());},[]);
  const load=useCallback(async()=>{
    if(!SB_URL||!SB_KEY){setState("unconfigured");return;}
    setState("loading");
    try{
      const fetchResults=(token:string)=>fetch(`${SB_URL}/rest/v1/results?select=*&order=created_at.desc&limit=50`,{headers:{apikey:SB_KEY,Authorization:`Bearer ${token}`}});
      let session=getSession();
      // Renew an expired/near-expiry access token before querying (RLS needs a valid authenticated JWT).
      if(session?.expires_at&&Date.now()/1000>session.expires_at-60)session=await refreshSession(SB_URL,SB_KEY)||session;
      let r=await fetchResults(session?.access_token||SB_KEY);
      if(r.status===401&&session?.refresh_token){
        const renewed=await refreshSession(SB_URL,SB_KEY);
        if(renewed)r=await fetchResults(renewed.access_token);
        else{clearSession();window.location.href="/login";return;}
      }
      if(!r.ok)throw new Error(String(r.status));
      const all:Result[]=await r.json();
      const me=getTeacher().email;
      setResults(all.filter(x=>x.teacher_email?x.teacher_email.toLowerCase()===me:me==="nourhigazy354@gmail.com"));
      setState("ok");
    }catch{setState("error");}
  },[]);
  useEffect(()=>{load();},[load]);
  async function copy(link:string){
    try{await navigator.clipboard.writeText(link);}catch{
      const t=document.createElement("textarea");t.value=link;document.body.appendChild(t);t.select();document.execCommand("copy");t.remove();}
    setCopied(link);setTimeout(()=>setCopied(""),2500);
  }
  return <main className="wrap">
    <h1>لوحة المعلمة 👩‍🏫</h1>
    {teacher.name&&<p className="sub" style={{fontSize:21}}>أهلًا بكِ يا {teacher.name} 🌸 هذا قسمك الخاص — طلابك ونتائجهم عندك إنتِ بس.</p>}
    <div className="note">
      <p style={{fontSize:19,lineHeight:1.9}}><b>كيف تشتغل؟</b> اختاري اللعبة، اكتبي اسم الطالب، انسخي الرابط الخاص فيه وابعتيه إله. الطالب بيفتح الرابط وبيلعب اللعبة بس — ما بيشوف باقي الموقع — وبعد ما يخلّص بتظهر نتيجته هون عندك تلقائيًا 🌸</p>
    </div>
    <h2>روابط الألعاب للطلاب 🔗</h2>
    <div className="grid">{gameLinks.map(g=>{
      const name=(names[g.slug]||"").trim();
      const q=new URLSearchParams();if(name)q.set("name",name);if(teacher.email)q.set("t",teacher.email);
      const link=`${BASE}/play/${g.slug}${q.toString()?`?${q}`:""}`;
      return <div key={g.slug} className="card">
        <h3>{g.title}</h3>
        <input value={names[g.slug]||""} onChange={e=>setNames({...names,[g.slug]:e.target.value})} placeholder="اسم الطالب / الطالبة" aria-label="اسم الطالب أو الطالبة" style={{width:"100%",fontSize:17,padding:10,borderRadius:12,border:"2px solid #14b8a6",fontFamily:"inherit",textAlign:"center"}}/>
        <p dir="ltr" style={{fontSize:13,wordBreak:"break-all",color:"#6b5b3e"}}>{link}</p>
        <button className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit",fontSize:17}} onClick={()=>copy(link)}>{copied===link?"تم النسخ ✅":"نسخ الرابط 📋"}</button>
        {" "}<a className="btn" style={{background:"#d97706"}} href={`/play/${g.slug}${q.toString()?`?${q}`:""}`} target="_blank" rel="noreferrer">معاينة 👀</a>
      </div>;})}
    </div>
    <h2 style={{marginTop:40}}>روابط الامتحانات للطلاب 📝</h2>
    <p className="sub">اختاري الامتحان واكتبي اسم الطالب وانسخي رابطه الخاص. الطالب بيحل وبيضغط «انتهيت»، وإجاباته بتوصلك هون تحت عشان تصححيها وتعطيه علامته 🌸</p>
    <div className="grid">{examLinks.map(e=>{
      const key="exam-"+e.slug;
      const name=(names[key]||"").trim();
      const q=new URLSearchParams();if(name)q.set("name",name);if(teacher.email)q.set("t",teacher.email);
      const link=`${BASE}/exam/${e.slug}${q.toString()?`?${q}`:""}`;
      return <div key={e.slug} className="card">
        <h3>{e.title}</h3>
        <input value={names[key]||""} onChange={ev=>setNames({...names,[key]:ev.target.value})} placeholder="اسم الطالب / الطالبة" aria-label="اسم الطالب أو الطالبة" style={{width:"100%",fontSize:17,padding:10,borderRadius:12,border:"2px solid #14b8a6",fontFamily:"inherit",textAlign:"center"}}/>
        <p dir="ltr" style={{fontSize:13,wordBreak:"break-all",color:"#6b5b3e"}}>{link}</p>
        <button className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit",fontSize:17}} onClick={()=>copy(link)}>{copied===link?"تم النسخ ✅":"نسخ الرابط 📋"}</button>
        {" "}<a className="btn" style={{background:"#d97706"}} href={`/exam/${e.slug}${q.toString()?`?${q}`:""}`} target="_blank" rel="noreferrer">معاينة 👀</a>
      </div>;})}
    </div>
    <h2 style={{marginTop:40}}>نتائج الطلاب ⭐ <button className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit"}} onClick={load}>تحديث 🔄</button></h2>
    {state==="loading"&&<p className="sub">جارٍ تحميل النتائج…</p>}
    {state==="unconfigured"&&<p className="sub">قاعدة البيانات غير مضبوطة بعد — أضيفي متغيرات البيئة في Vercel.</p>}
    {state==="error"&&<p className="sub">ما قدرت أجيب النتائج — تأكدي أن جدول results موجود في Supabase، ثم اضغطي تحديث.</p>}
    {state==="ok"&&results.length===0&&<p className="sub">لسا ما في نتائج. ابعتي رابط لعبة لطالب، وبعد ما يلعب بتظهر نتيجته هون 🌸</p>}
    {state==="ok"&&results.length>0&&<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",background:"#fff",borderRadius:16}}>
      <thead><tr>{["الاسم","اللعبة","النتيجة","الوقت"].map(h=><th key={h} style={{padding:14,background:"#ccfbf1",color:"#0f766e",fontSize:18}}>{h}</th>)}</tr></thead>
      <tbody>{results.map(r=>{
        const hasAnswers=Array.isArray(r.answers)&&r.answers.length>0;
        const open=openId===r.id;
        return <Fragment key={r.id}>
        <tr onClick={()=>hasAnswers&&setOpenId(open?"":r.id)}
          style={{borderTop:"1px solid #f0d9a8",textAlign:"center",cursor:hasAnswers?"pointer":"default",background:open?"#ecfdf5":"transparent"}}>
          <td style={{padding:12,fontWeight:900}}>{r.student_name}</td>
          <td style={{padding:12}}>{gameTitle(r.game_slug)}{hasAnswers?(open?" 🔼":" 🔽 اضغطي للتصحيح"):""}</td>
          <td style={{padding:12}}>{r.score} من {r.total} ⭐</td>
          <td style={{padding:12}}>{new Date(r.created_at).toLocaleString("ar",{dateStyle:"medium",timeStyle:"short"})}</td>
        </tr>
        {open&&hasAnswers&&<tr key={r.id+"-a"} style={{background:"#fffdf7"}}>
          <td colSpan={4} style={{padding:"8px 18px 18px"}}>
            <p style={{fontWeight:900,color:"#0f766e"}}>إجابات {r.student_name} — صححيها وأعطيه علامته ✍️</p>
            {r.answers!.map((a,i)=>{
              const written=a.type==="written";
              const ok=!written&&a.given!==""&&a.given===a.correct;
              return <div key={i} style={{borderTop:"1px dashed #f0d9a8",padding:"10px 0",lineHeight:1.9}}>
                <div style={{fontWeight:700}}>{written?"✍️":ok?"✅":"❌"} {i+1}. {a.q}</div>
                <div>إجابة الطالب: <b>{a.given||"— ما جاوب —"}</b></div>
                <div style={{color:"#6b5b3e"}}>{written?"الإجابة النموذجية":"الإجابة الصحيحة"}: {a.correct}</div>
              </div>;})}
          </td>
        </tr>}
        </Fragment>;})}</tbody></table></div>}
  </main>;
}
