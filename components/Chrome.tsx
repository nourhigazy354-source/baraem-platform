"use client";
import {usePathname} from "next/navigation";
import Header from "./Header";
import AuthGuard from "./AuthGuard";
export default function Chrome({children}:{children:React.ReactNode}){
  const path=usePathname();
  const standalone=path==="/login"||path==="/privacy"||path?.startsWith("/play/")||path?.startsWith("/exam/");
  if(standalone)return <>{children}</>;
  return <AuthGuard><Header/>{children}<footer>منصة براعم إتقان — إعداد المعلمة نور 🌿
    <br/><a href="/privacy" style={{color:"inherit"}}>سياسة الخصوصية</a></footer></AuthGuard>;
}
