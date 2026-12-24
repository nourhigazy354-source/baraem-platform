import Link from "next/link";
const nav=[["الرئيسية","/"],["الألعاب","/games"],["الأسئلة والمسابقات","/questions"],["البطاقات","/cards"],["الحفلات","/parties"],["لوحة المعلمة","/dashboard"]];
export default function Header(){return <header className="header"><Link href="/" className="brand"><span className="logo">إتقان</span><span>منصة براعم إتقان<small>ألعاب وبطاقات وحفلات لبراعم القرآن</small></span></Link><nav>{nav.map(([t,h])=><Link key={h} href={h}>{t}</Link>)}</nav></header>}
