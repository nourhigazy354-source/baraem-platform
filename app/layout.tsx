import type {Metadata,Viewport} from "next";
import "./globals.css";import Chrome from "@/components/Chrome";
export const metadata:Metadata={
  title:"منصة براعم إتقان",
  description:"ألعاب وبطاقات وحفلات لبراعم القرآن ٤–٧",
  manifest:"/manifest.webmanifest",
  applicationName:"منصة براعم إتقان",
  verification:{google:"TYFFuglWj9xvQQbFp-QmzRJz6GYLOTi-f0uVomwUDas"},
  appleWebApp:{capable:true,title:"براعم إتقان",statusBarStyle:"default"},
  icons:{
    icon:[{url:"/icon-192.png",sizes:"192x192",type:"image/png"}],
    apple:[{url:"/apple-touch-icon.png",sizes:"180x180",type:"image/png"}],
  },
  other:{"mobile-web-app-capable":"yes"},
};
export const viewport:Viewport={themeColor:"#0f766e"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl"><body><Chrome>{children}</Chrome></body></html>}
