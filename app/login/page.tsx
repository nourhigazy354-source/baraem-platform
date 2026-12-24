"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {getSession,saveTeacher} from "@/lib/session";
const SB_URL=process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export default function Login(){
  const router=useRouter();
  const [name,setName]=useState("");
  const [email,setEmail]=useState("nourhigazy354@gmail.com");
  const [state,setState]=useState<"idle"|"sending"|"sent"|"error">("idle");
  const [msg,setMsg]=useState("");
  useEffect(()=>{if(getSession())router.replace("/dashboard");},[router]);
  async function submit(e:React.FormEvent){
    e.preventDefault();
    const em=email.trim().toLowerCase();const nm=name.trim();
    if(!nm){setState("error");setMsg("اكتبي اسمك أولًا يا معلمة 🌸");return;}
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){setState("error");setMsg("تأكدي من الإيميل، شكله مو صحيح 🌸");return;}
    if(!SB_URL||!SB_KEY){setState("error");setMsg("قاعدة البيانات غير مضبوطة بعد، خبريني أصلحها.");return;}
    setState("sending");setMsg("");
    saveTeacher(em,nm);
    try{
      const redirect=encodeURIComponent("https://baraem-platform.vercel.app/dashboard");
      const r=await fetch(`${SB_URL}/auth/v1/otp?redirect_to=${redirect}`,{
        method:"POST",
        headers:{apikey:SB_KEY,Authorization:`Bearer ${SB_KEY}`,"Content-Type":"application/json"},
        body:JSON.stringify({email:em,create_user:true,data:{teacher_name:nm}})});
      if(!r.ok){
        const t=await r.text().catch(()=>"");
        throw new Error(t);
      }
      setState("sent");
      setMsg("وصلك رابط الدخول على إيميلك، افتحيه وبتدخلي مباشرة 🌸");
    }catch{
      setState("error");
      setMsg("ما قدرت أبعت رابط الدخول هلأ، تأكدي من الإيميل وحاولي مرة ثانية 🌸");
    }
  }
  const input:React.CSSProperties={width:"100%",fontSize:19,padding:"13px 16px",borderRadius:14,border:"2px solid #14b8a6",fontFamily:"inherit",textAlign:"center",background:"#fffdf7",color:"#23403d"};
  return <main className="wrap" style={{maxWidth:560,paddingTop:48}}>
    <div style={{background:"#fff",border:"2px solid #f0d9a8",borderRadius:28,padding:"36px 28px",boxShadow:"0 12px 32px #00000014",textAlign:"center"}}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/itkan-logo.png" alt="إتقان للتعليم والتنمية" style={{height:84,objectFit:"contain"}}/>
      <div style={{fontSize:44}}>🌿📖⭐</div>
      <h1 style={{color:"#0f766e",margin:"8px 0"}}>تسجيل دخول المعلمة</h1>
      <p className="sub" style={{lineHeight:1.9}}>أهلًا وسهلًا بكِ في منصة براعم إتقان 🌸<br/>
      سجّلي دخولك وبيكون عندك قسمك الخاص: لوحتك وطلابك ونتائجهم، منفصلة عن باقي المعلمات.</p>
      {state==="sent"
        ?<div className="note" style={{fontSize:20,lineHeight:1.9}}>✅ {msg}<br/>
          <span style={{fontSize:16}}>إذا ما وصلك، شوفي مجلد الرسائل غير المرغوبة (Spam).</span></div>
        :<form onSubmit={submit} style={{display:"grid",gap:14,marginTop:10}}>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="اسم المعلمة" style={input} autoComplete="name"/>
          <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="إيميل المعلمة" type="email" dir="ltr" style={input} autoComplete="email"/>
          <button className="btn" type="submit" disabled={state==="sending"}
            style={{border:0,cursor:"pointer",fontFamily:"inherit",fontSize:21,padding:"13px 16px",opacity:state==="sending"?.6:1}}>
            {state==="sending"?"جارٍ الإرسال…":"أرسلي لي رابط الدخول 📩"}</button>
          {state==="error"&&<p style={{color:"#b91c1c",fontWeight:700,margin:0}}>{msg}</p>}
        </form>}
      <p style={{color:"#8a6d3b",fontSize:14,marginTop:22}}>بدون كلمة مرور — بيوصلك رابط دخول على إيميلك، اضغطيه وبتدخلي مباشرة.</p>
    </div>
  </main>;
}
