"use client";
import {useCallback,useEffect,useState} from "react";
import {gameLinks} from "@/lib/content";
const SB_URL=process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const BASE="https://baraem-platform.vercel.app";
type Result={id:string;student_name:string;game_slug:string;score:number;total:number;created_at:string};
const gameTitle=(slug:string)=>gameLinks.find(g=>g.slug===slug)?.title||slug;
export default function Dashboard(){
  const [results,setResults]=useState<Result[]>([]);
  const [state,setState]=useState<"loading"|"ok"|"error"|"unconfigured">("loading");
  const [names,setNames]=useState<Record<string,string>>({});
  const [copied,setCopied]=useState("");
  const load=useCallback(async()=>{
    if(!SB_URL||!SB_KEY){setState("unconfigured");return;}
    setState("loading");
    try{
      const r=await fetch(`${SB_URL}/rest/v1/results?select=*&order=created_at.desc&limit=50`,{headers:{apikey:SB_KEY,Authorization:`Bearer ${SB_KEY}`}});
      if(!r.ok)throw new Error(String(r.status));
      setResults(await r.json());setState("ok");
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
    <div className="note">
      <p style={{fontSize:19,lineHeight:1.9}}><b>كيف تشتغل؟</b> اختاري اللعبة، اكتبي اسم الطالب، انسخي الرابط الخاص فيه وابعتيه إله. الطالب بيفتح الرابط وبيلعب اللعبة بس — ما بيشوف باقي الموقع — وبعد ما يخلّص بتظهر نتيجته هون عندك تلقائيًا 🌸</p>
    </div>
    <h2>روابط الألعاب للطلاب 🔗</h2>
    <div className="grid">{gameLinks.map(g=>{
      const name=(names[g.slug]||"").trim();
      const link=`${BASE}/play/${g.slug}${name?`?name=${encodeURIComponent(name)}`:""}`;
      return <div key={g.slug} className="card">
        <h3>{g.title}</h3>
        <input value={names[g.slug]||""} onChange={e=>setNames({...names,[g.slug]:e.target.value})} placeholder="اسم الطالب / الطالبة" style={{width:"100%",fontSize:17,padding:10,borderRadius:12,border:"2px solid #14b8a6",fontFamily:"inherit",textAlign:"center"}}/>
        <p dir="ltr" style={{fontSize:13,wordBreak:"break-all",color:"#6b5b3e"}}>{link}</p>
        <button className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit",fontSize:17}} onClick={()=>copy(link)}>{copied===link?"تم النسخ ✅":"نسخ الرابط 📋"}</button>
        {" "}<a className="btn" style={{background:"#d97706"}} href={`/play/${g.slug}${name?`?name=${encodeURIComponent(name)}`:""}`} target="_blank" rel="noreferrer">معاينة 👀</a>
      </div>;})}
    </div>
    <h2 style={{marginTop:40}}>نتائج الطلاب ⭐ <button className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit"}} onClick={load}>تحديث 🔄</button></h2>
    {state==="loading"&&<p className="sub">جارٍ تحميل النتائج…</p>}
    {state==="unconfigured"&&<p className="sub">قاعدة البيانات غير مضبوطة بعد — أضيفي متغيرات البيئة في Vercel.</p>}
    {state==="error"&&<p className="sub">ما قدرت أجيب النتائج — تأكدي أن جدول results موجود في Supabase، ثم اضغطي تحديث.</p>}
    {state==="ok"&&results.length===0&&<p className="sub">لسا ما في نتائج. ابعتي رابط لعبة لطالب، وبعد ما يلعب بتظهر نتيجته هون 🌸</p>}
    {state==="ok"&&results.length>0&&<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",background:"#fff",borderRadius:16}}>
      <thead><tr>{["الاسم","اللعبة","النتيجة","الوقت"].map(h=><th key={h} style={{padding:14,background:"#ccfbf1",color:"#0f766e",fontSize:18}}>{h}</th>)}</tr></thead>
      <tbody>{results.map(r=><tr key={r.id} style={{borderTop:"1px solid #f0d9a8",textAlign:"center"}}>
        <td style={{padding:12,fontWeight:900}}>{r.student_name}</td>
        <td style={{padding:12}}>{gameTitle(r.game_slug)}</td>
        <td style={{padding:12}}>{r.score} من {r.total} ⭐</td>
        <td style={{padding:12}}>{new Date(r.created_at).toLocaleString("ar",{dateStyle:"medium",timeStyle:"short"})}</td>
      </tr>)}</tbody></table></div>}
  </main>;
}
