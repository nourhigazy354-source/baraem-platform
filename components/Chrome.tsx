"use client";
import {usePathname} from "next/navigation";
import Header from "./Header";
import AuthGuard from "./AuthGuard";
import InstallButton from "./InstallButton";
import LanguageProvider,{useLang} from "./LanguageProvider";

function Footer(){
  const {t}=useLang();
  return <footer>{t("footer")}
    <br/><a href="/privacy" style={{color:"inherit"}}>{t("privacy")}</a></footer>;
}

export default function Chrome({children}:{children:React.ReactNode}){
  const path=usePathname();
  const studentPage=path?.startsWith("/play/")||path?.startsWith("/exam/")||path?.startsWith("/party/")||path?.startsWith("/reminder/")||path?.startsWith("/friday/play");
  const standalone=path==="/login"||path==="/privacy"||studentPage;
  const body=standalone
    ? <>{children}{!studentPage&&<InstallButton/>}</>
    : <AuthGuard><Header/>{children}<Footer/><InstallButton/></AuthGuard>;
  return <LanguageProvider>{body}</LanguageProvider>;
}
