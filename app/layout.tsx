import "./globals.css";import Chrome from "@/components/Chrome";
export const metadata={title:"منصة براعم إتقان",description:"ألعاب وبطاقات وحفلات لبراعم القرآن ٤–٧"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl"><body><Chrome>{children}</Chrome></body></html>}
