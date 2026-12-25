"use client";
import {useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {getSession,saveSession,saveTeacher,emailFromToken} from "@/lib/session";
import {useLang} from "@/components/LanguageProvider";
import LanguageSwitcher from "@/components/LanguageSwitcher";
const SB_URL=process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const GOOGLE_CLIENT_ID=process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
declare global{interface Window{google?:any}}
export default function Login(){
  const router=useRouter();
  const {t,lang}=useLang();
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [state,setState]=useState<"idle"|"sending"|"sent"|"error">("idle");
  const [msgKey,setMsg]=useState("");
  const [gisFailed,setGisFailed]=useState(false);
  const gisRef=useRef<HTMLDivElement>(null);
  const nameRef=useRef("");
  useEffect(()=>{nameRef.current=name;},[name]);
  useEffect(()=>{if(getSession())router.replace("/dashboard");},[router]);
  useEffect(()=>{
    if(!GOOGLE_CLIENT_ID)return;
    let cancelled=false;
    async function sha256Hex(text:string){
      const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
    }
    async function onCredential(resp:{credential?:string},rawNonce:string){
      if(!resp.credential||!SB_URL||!SB_KEY){setState("error");setMsg("login.errGoogle");return;}
      setState("sending");setMsg("");
      try{
        const r=await fetch(`${SB_URL}/auth/v1/token?grant_type=id_token`,{
          method:"POST",
          headers:{apikey:SB_KEY,"Content-Type":"application/json"},
          body:JSON.stringify({provider:"google",id_token:resp.credential,nonce:rawNonce})});
        const data=await r.json().catch(()=>null);
        if(!r.ok||!data?.access_token)throw new Error("google id_token exchange failed");
        const email=String(data.user?.email||emailFromToken(data.access_token)).toLowerCase();
        saveSession({access_token:data.access_token,refresh_token:data.refresh_token||undefined,
          expires_at:data.expires_at?Number(data.expires_at):(data.expires_in?Math.floor(Date.now()/1000)+Number(data.expires_in):undefined),
          email});
        let pending="";try{pending=localStorage.getItem("baraem-teacher-pending")||"";}catch{}
        const nm=nameRef.current.trim()||pending.trim()||String(data.user?.user_metadata?.full_name||data.user?.user_metadata?.name||"").trim();
        if(email&&nm)saveTeacher(email,nm);
        try{localStorage.removeItem("baraem-teacher-pending");}catch{}
        router.replace("/dashboard");
      }catch{
        setState("error");setMsg("login.errGoogle");
      }
    }
    async function init(){
      try{
        const rawNonce=crypto.randomUUID();
        const hashedNonce=await sha256Hex(rawNonce);
        if(cancelled||!window.google?.accounts?.id||!gisRef.current)throw new Error("GIS unavailable");
        window.google.accounts.id.initialize({
          client_id:GOOGLE_CLIENT_ID,
          callback:(resp:{credential?:string})=>{void onCredential(resp,rawNonce);},
          nonce:hashedNonce,auto_select:false,cancel_on_tap_outside:true});
        gisRef.current.innerHTML="";
        window.google.accounts.id.renderButton(gisRef.current,{
          type:"standard",theme:"outline",size:"large",text:"continue_with",
          shape:"rectangular",logo_alignment:"left",locale:lang,
          width:Math.min(400,Math.max(240,gisRef.current.clientWidth||400))});
      }catch{if(!cancelled)setGisFailed(true);}
    }
    if(window.google?.accounts?.id){void init();}
    else{
      const existing=document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
      const script=existing||document.createElement("script");
      const onLoad=()=>{void init();};
      const onError=()=>{if(!cancelled)setGisFailed(true);};
      script.addEventListener("load",onLoad);script.addEventListener("error",onError);
      if(!existing){script.src="https://accounts.google.com/gsi/client";script.async=true;script.defer=true;document.head.appendChild(script);}
      return ()=>{cancelled=true;script.removeEventListener("load",onLoad);script.removeEventListener("error",onError);};
    }
    return ()=>{cancelled=true;};
  },[router,lang]);
  async function submit(e:React.FormEvent){
    e.preventDefault();
    const em=email.trim().toLowerCase();const nm=name.trim();
    if(!nm){setState("error");setMsg("login.errName");return;}
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){setState("error");setMsg("login.errEmail");return;}
    if(!SB_URL||!SB_KEY){setState("error");setMsg("login.errDb");return;}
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
      setMsg("login.sent");
    }catch{
      setState("error");
      setMsg("login.errSend");
    }
  }
  function google(){
    if(!SB_URL){setState("error");setMsg("login.errDb");return;}
    const nm=name.trim();
    if(nm){try{localStorage.setItem("baraem-teacher-pending",nm);}catch{}}
    const redirect=encodeURIComponent("https://baraem-platform.vercel.app/dashboard");
    window.location.href=`${SB_URL}/auth/v1/authorize?provider=google&redirect_to=${redirect}`;
  }
  const input:React.CSSProperties={width:"100%",fontSize:19,padding:"13px 16px",borderRadius:14,border:"2px solid #14b8a6",fontFamily:"inherit",textAlign:"center",background:"#fffdf7",color:"#23403d"};
  return <main className="wrap" style={{maxWidth:560,paddingTop:48}}>
    <div style={{display:"flex",justifyContent:"flex-end",marginBottom:14}}><LanguageSwitcher/></div>
    <div style={{background:"#fff",border:"2px solid #f0d9a8",borderRadius:28,padding:"36px 28px",boxShadow:"0 12px 32px #00000014",textAlign:"center"}}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/baraem-itkan-logo.png" alt="براعم إتقان" style={{height:150,objectFit:"contain"}}/>
      <div style={{fontSize:44}}>🌿📖⭐</div>
      <h1 style={{color:"#0f766e",margin:"8px 0"}}>{t("login.title")}</h1>
      <p className="sub" style={{lineHeight:1.9}}>{t("login.welcome")}<br/>{t("login.sub")}</p>
      {state==="sent"
        ?<div className="note" style={{fontSize:20,lineHeight:1.9}}>✅ {t(msgKey)}<br/>
          <span style={{fontSize:16}}>{t("login.spam")}</span></div>
        :<div style={{display:"grid",gap:14,marginTop:10}}>
          {GOOGLE_CLIENT_ID&&!gisFailed&&
            <div ref={gisRef} aria-label={t("login.google")} style={{display:"flex",justifyContent:"center",minHeight:44,width:"100%"}}/>}
          {(gisFailed||(state==="error"&&msgKey==="login.errGoogle"))&&
            <p role="alert" style={{color:"#0f766e",fontWeight:800,margin:0,fontSize:17}}>{t("login.googleAltHint")}</p>}
          <button type="button" onClick={google}
            style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,width:"100%",background:(gisFailed||(state==="error"&&msgKey==="login.errGoogle"))?"#ccfbf1":"#fff",color:"#3c4043",border:(gisFailed||(state==="error"&&msgKey==="login.errGoogle"))?"3px solid #0f766e":"2px solid #dadce0",borderRadius:14,padding:"13px 16px",fontSize:19,fontWeight:800,fontFamily:"inherit",cursor:"pointer",boxShadow:"0 2px 8px #00000014"}}>
            <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C41 35.4 44 30.2 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>
            {GOOGLE_CLIENT_ID?t("login.googleAlt"):t("login.google")}
          </button>
          <div style={{display:"flex",alignItems:"center",gap:12,color:"#8a6d3b",fontWeight:700}}>
            <span style={{flex:1,height:1,background:"#e8d9b8"}}/>{t("login.or")}<span style={{flex:1,height:1,background:"#e8d9b8"}}/>
          </div>
          <form onSubmit={submit} style={{display:"grid",gap:14}}>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder={t("login.teacherName")} aria-label={t("login.teacherName")} style={input} autoComplete="name"/>
          <input value={email} onChange={e=>setEmail(e.target.value)} placeholder={t("login.teacherEmail")} aria-label={t("login.teacherEmail")} type="email" dir="ltr" style={input} autoComplete="email"/>
          <button className="btn" type="submit" disabled={state==="sending"}
            style={{border:0,cursor:"pointer",fontFamily:"inherit",fontSize:21,padding:"13px 16px",opacity:state==="sending"?.6:1}}>
            {state==="sending"?t("login.sending"):t("login.sendLink")}</button>
          {state==="error"&&<p role="alert" style={{color:"#b91c1c",fontWeight:700,margin:0}}>{t(msgKey)}</p>}
          </form>
        </div>}
      <p style={{color:"#8a6d3b",fontSize:14,marginTop:22}}>{t("login.noPassword")}</p>
      <p style={{fontSize:14,marginTop:6}}><a href="/privacy" style={{color:"#0f766e",fontWeight:700}}>{t("privacy")}</a></p>
    </div>
  </main>;
}
