"use client";
import {usePathname} from "next/navigation";
import {useEffect,useState} from "react";
import Header from "./Header";
import AuthGuard from "./AuthGuard";
import InstallButton from "./InstallButton";
import LanguageSwitcher from "./LanguageSwitcher";
import LanguageProvider,{useLang} from "./LanguageProvider";
import {getSession} from "@/lib/session";

function Footer(){
  const {t}=useLang();
  return <footer>{t("footer")}</footer>;
}

export default function Chrome({children}:{children:React.ReactNode}){
  const path=usePathname();
  // null = not checked yet: never flash the ☰ menu before we know.
  const [authed,setAuthed]=useState<boolean|null>(null);
  useEffect(()=>{
    if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(()=>{});
    const onPrompt=(e:Event)=>{e.preventDefault();
      (window as unknown as {__baraemInstallPrompt?:Event}).__baraemInstallPrompt=e;};
    window.addEventListener("beforeinstallprompt",onPrompt);
    return ()=>window.removeEventListener("beforeinstallprompt",onPrompt);
  },[]);
  useEffect(()=>{
    const check=()=>setAuthed(Boolean(getSession()));
    check();
    window.addEventListener("storage",check);
    window.addEventListener("focus",check);
    return ()=>{window.removeEventListener("storage",check);window.removeEventListener("focus",check);};
  },[path]);
  const studentPage=path?.startsWith("/play/")||path?.startsWith("/exam/")||path?.startsWith("/party/")||path?.startsWith("/reminder/")||path?.startsWith("/friday/play");
  const standalone=path==="/login"||path==="/privacy"||studentPage;
  // Before login the home page is only the lively welcome + login button
  // (plus a small language switcher): no ☰, no sections, no footer.
  // The menu with every section appears only after the teacher signs in.
  const body=standalone
    ? <>{children}{!studentPage&&<InstallButton/>}</>
    : path==="/"
      ? authed
        ? <><Header/>{children}<Footer/></>
        : <><div style={{display:"flex",justifyContent:"flex-end",padding:"12px 16px 0"}}>
            <LanguageSwitcher/></div>{children}</>
      : <AuthGuard><Header/>{children}<Footer/></AuthGuard>;
  return <LanguageProvider>{body}</LanguageProvider>;
}
