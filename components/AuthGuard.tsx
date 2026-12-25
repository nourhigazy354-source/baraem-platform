"use client";
import {useEffect,useState} from "react";
import {usePathname,useRouter} from "next/navigation";
import {SESSION_KEY,emailFromToken,getSession} from "@/lib/session";
import {useLang} from "./LanguageProvider";
export default function AuthGuard({children}:{children:React.ReactNode}){
  const path=usePathname();const router=useRouter();const {t}=useLang();
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    // Magic-link redirect: #access_token=...&refresh_token=...&expires_at=...
    if(window.location.hash.includes("access_token")){
      const h=new URLSearchParams(window.location.hash.slice(1));
      const access_token=h.get("access_token")||"";
      if(access_token){
        const session={access_token,refresh_token:h.get("refresh_token")||undefined,
          expires_at:h.get("expires_at")?Number(h.get("expires_at")):undefined,
          email:emailFromToken(access_token)};
        try{localStorage.setItem(SESSION_KEY,JSON.stringify(session));}catch{}
      }
      window.history.replaceState(null,"",window.location.pathname+window.location.search);
    }
    const pub=path==="/login"||path==="/privacy"||path?.startsWith("/play/")||path?.startsWith("/exam/");
    if(!pub&&!getSession()){router.replace("/login");return;}
    setReady(true);
  },[path,router]);
  if(!ready)return <main className="wrap" style={{textAlign:"center",paddingTop:80}}>
    <div style={{fontSize:56}}>🌿📖⭐</div><p className="sub">{t("loadingMoment")}</p></main>;
  return <>{children}</>;
}
