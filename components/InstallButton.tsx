"use client";
import {useEffect,useRef,useState} from "react";
import {useLang} from "./LanguageProvider";
import {usePathname} from "next/navigation";

type InstallPromptEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};

export default function InstallButton({variant}:{variant?:"menu"}={}){
  const {t}=useLang();
  const path=usePathname();
  const inFlow=path==="/login"||path==="/privacy";
  const deferred=useRef<InstallPromptEvent|null>(null);
  const [ready,setReady]=useState(false);      // نافذة تثبيت Chrome جاهزة
  const [installed,setInstalled]=useState(true); // مخفي حتى نتأكد أنه غير مثبّت
  const [ios,setIos]=useState(false);
  const [inApp,setInApp]=useState(false);
  const [showHelp,setShowHelp]=useState(false);
  const [dismissed,setDismissed]=useState(false);

  useEffect(()=>{
    if("serviceWorker" in navigator){
      navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(()=>{});
    }
    // حدث التثبيت قد يصل قبل تركيب الزر: التقطناه مبكراً في Chrome
    const early=(window as unknown as {__baraemInstallPrompt?:InstallPromptEvent}).__baraemInstallPrompt;
    if(early){deferred.current=early;setReady(true);}
    const standalone=window.matchMedia("(display-mode: standalone)").matches
      ||(navigator as unknown as {standalone?:boolean}).standalone===true;
    setInstalled(standalone);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    setInApp(/whatsapp|instagram|fban|fbav|; wv\)/i.test(navigator.userAgent));
    try{if(sessionStorage.getItem("baraem-install-dismissed"))setDismissed(true);}catch{}
    const onPrompt=(e:Event)=>{e.preventDefault();deferred.current=e as InstallPromptEvent;setReady(true);};
    const onInstalled=()=>{setInstalled(true);deferred.current=null;setReady(false);};
    window.addEventListener("beforeinstallprompt",onPrompt);
    window.addEventListener("appinstalled",onInstalled);
    return ()=>{
      window.removeEventListener("beforeinstallprompt",onPrompt);
      window.removeEventListener("appinstalled",onInstalled);
    };
  },[]);

  if(installed||(dismissed&&variant!=="menu"))return null;

  async function install(){
    if(deferred.current){
      await deferred.current.prompt();
      const choice=await deferred.current.userChoice.catch(()=>null);
      deferred.current=null;setReady(false);
      if(choice?.outcome==="accepted")setInstalled(true);
    }else{
      setShowHelp(v=>!v);
    }
  }
  function dismiss(){
    setDismissed(true);
    try{sessionStorage.setItem("baraem-install-dismissed","1");}catch{}
  }

  if(variant==="menu")return <div>
    <button type="button" onClick={install}
      style={{background:"#0f766e",color:"#fff",border:0,cursor:"pointer",fontFamily:"inherit",
        fontSize:16,fontWeight:900,padding:"12px 16px",minHeight:48,width:"100%",borderRadius:999}}>
      {t("install.btn")}
    </button>
    {showHelp&&<div role="note" style={{background:"#fff",border:"2px solid #14b8a6",borderRadius:16,
        padding:"12px 16px",marginTop:8,textAlign:"center",fontSize:15,lineHeight:1.8}}>
      {inApp
        ?<>{t("install.inApp")}</>
        :ios
        ?<>{t("install.ios",{share:t("install.share"),add:t("install.addHome")})}</>
        :<>{t("install.other",{menu:"⋮",install:t("install.install"),add:t("install.addHome")})}</>}
    </div>}
  </div>;

  return <div>{!inFlow&&<div aria-hidden style={{height:"calc(84px + env(safe-area-inset-bottom))"}}/>}
  <div style={inFlow
    ?{display:"flex",flexDirection:"column",alignItems:"center",gap:8,padding:"4px 14px calc(20px + env(safe-area-inset-bottom))"}
    :{position:"fixed",bottom:"calc(12px + env(safe-area-inset-bottom))",insetInlineEnd:12,
      display:"flex",flexDirection:"column",alignItems:"flex-end",gap:8,zIndex:50,pointerEvents:"none"}}>
    {showHelp&&<div role="note" style={{pointerEvents:"auto",background:"#fff",border:"2px solid #14b8a6",borderRadius:16,
        padding:"12px 16px",maxWidth:420,textAlign:"center",fontSize:16,lineHeight:1.8,boxShadow:"0 10px 28px #00000022"}}>
      {inApp
        ?<>{t("install.inApp")}</>
        :ios
        ?<>{t("install.ios",{share:t("install.share"),add:t("install.addHome")})}</>
        :<>{t("install.other",{menu:"⋮",install:t("install.install"),add:t("install.addHome")})}</>}
    </div>}
    <div style={{pointerEvents:"auto",display:"flex",alignItems:"center",gap:6}}>
      <button type="button" onClick={install}
        style={{background:"#0f766e",color:"#fff",border:0,cursor:"pointer",fontFamily:"inherit",
          fontSize:15,fontWeight:900,padding:"10px 18px",minHeight:44,borderRadius:999,
          boxShadow:"0 10px 24px #0f766e55"}}>
        {t("install.btn")}{ready?"":""}
      </button>
      <button type="button" onClick={dismiss} aria-label={t("install.hide")}
        style={{background:"#fff",color:"#5f4f33",border:"2px solid #ecd9ac",cursor:"pointer",fontFamily:"inherit",
          width:36,height:36,borderRadius:999,fontSize:16,lineHeight:1}}>✕</button>
    </div>
  </div></div>;
}
