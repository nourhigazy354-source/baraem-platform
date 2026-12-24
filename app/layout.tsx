import "./globals.css";import Header from "@/components/Header";
export const metadata={title:"منصة براعم إتقان",description:"ألعاب وبطاقات وحفلات لبراعم القرآن ٤–٧"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl"><body><Header/>{children}<footer>منصة براعم إتقان — إعداد المعلمة نور 🌿</footer></body></html>}
