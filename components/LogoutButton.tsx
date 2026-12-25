"use client";
import {useRouter} from "next/navigation";
import {clearSession} from "@/lib/session";
import {useLang} from "./LanguageProvider";
export default function LogoutButton(){
  const router=useRouter();const {t}=useLang();
  return <button onClick={()=>{clearSession();router.replace("/login");}}
    style={{color:"#fff",background:"#d97706",border:0,cursor:"pointer",padding:"12px 16px",minHeight:48,width:"100%",borderRadius:999,fontWeight:700,fontFamily:"inherit",fontSize:16}}>
    {t("logout")}</button>;
}
