"use client";
import {usePathname} from "next/navigation";
import Header from "./Header";
import AuthGuard from "./AuthGuard";
import InstallButton from "./InstallButton";
export default function Chrome({children}:{children:React.ReactNode}){
  const path=usePathname();
  const studentPage=path?.startsWith("/play/")||path?.startsWith("/exam/");
  const standalone=path==="/login"||path==="/privacy"||studentPage;
  if(standalone)return <>{children}{!studentPage&&<InstallButton/>}</>;
  return <AuthGuard><Header/>{children}<footer>منصة براعم إتقان — إعداد المعلمة نور 🌿
    <br/><a href="/privacy" style={{color:"inherit"}}>سياسة الخصوصية</a></footer><InstallButton/></AuthGuard>;
}
