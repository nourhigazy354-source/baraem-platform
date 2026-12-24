"use client";
import {useRouter} from "next/navigation";
import {clearSession} from "@/lib/session";
export default function LogoutButton(){
  const router=useRouter();
  return <button onClick={()=>{clearSession();router.replace("/login");}}
    style={{color:"#fff",background:"#d97706",border:0,cursor:"pointer",padding:"8px 14px",borderRadius:999,fontWeight:700,fontFamily:"inherit",fontSize:15}}>
    تسجيل الخروج 👋</button>;
}
