"use client";
import {usePathname} from "next/navigation";
import Header from "./Header";
export default function Chrome({children}:{children:React.ReactNode}){
  const path=usePathname();
  const standalone=path?.startsWith("/play/")||path?.startsWith("/exam/");
  if(standalone)return <>{children}</>;
  return <><Header/>{children}<footer>منصة براعم إتقان — إعداد المعلمة نور 🌿</footer></>;
}
