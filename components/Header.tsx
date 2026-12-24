import Link from "next/link";
import LogoutButton from "./LogoutButton";
const nav=[["الرئيسية","/"],["الألعاب","/games"],["الأسئلة والمسابقات","/questions"],["البطاقات","/cards"],["الحفلات","/parties"],["لوحة المعلمة","/dashboard"]];
export default function Header(){return <header className="header"><Link href="/" className="brand"><img src="/itkan-logo.png" alt="إتقان للتعليم والتنمية" style={{height:52,width:"auto",objectFit:"contain"}}/><span>منصة براعم إتقان<small>ألعاب وبطاقات وحفلات لبراعم القرآن</small></span></Link><nav>{nav.map(([t,h])=><Link key={h} href={h}>{t}</Link>)}<LogoutButton/></nav></header>}
