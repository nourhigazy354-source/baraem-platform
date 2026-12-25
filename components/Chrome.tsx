"use client";
import {usePathname} from "next/navigation";
import {useEffect} from "react";
import Header from "./Header";
import AuthGuard from "./AuthGuard";
import InstallButton from "./InstallButton";
import LanguageProvider,{useLang} from "./LanguageProvider";

function Footer(){
  const {t}=useLang();
  return <footer>{t("footer")}</footer>;
}

export default function Chrome({children}:{children:React.ReactNode}){
  const path=usePathname();
  useEffect(()=>{
    if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(()=>{});
    const onPrompt=(e:Event)=>{e.preventDefault();
      (window as unknown as {__baraemInstallPrompt?:Event}).__baraemInstallPrompt=e;};
    window.addEventListener("beforeinstallprompt",onPrompt);
    return ()=>window.removeEventListener("beforeinstallprompt",onPrompt);
  },[]);
  const studentPage=path?.startsWith("/play/")||path?.startsWith("/exam/")||path?.startsWith("/party/")||path?.startsWith("/reminder/")||path?.startsWith("/friday/play");
  const standalone=path==="/login"||path==="/privacy"||studentPage;
  const body=standalone
    ? <>{children}{!studentPage&&<InstallButton/>}</>
    : path==="/"
      ? <><Header/>{children}<Footer/></>
      : <AuthGuard><Header/>{children}<Footer/></AuthGuard>;
  return <LanguageProvider>{body}</LanguageProvider>;
}
