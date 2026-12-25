"use client";
import Link from "next/link";
import LogoutButton from "./LogoutButton";
import LanguageSwitcher from "./LanguageSwitcher";
import {useLang} from "./LanguageProvider";
const nav:[string,string][]=[["nav.home","/"],["nav.games","/games"],["nav.questions","/questions"],["nav.cards","/cards"],["nav.parties","/parties"],["nav.reminders","/reminders"],["nav.friday","/friday"],["nav.dashboard","/dashboard"]];
export default function Header(){
  const {t}=useLang();
  return <header className="header"><Link href="/" className="brand"><img src="/baraem-itkan-logo.png" alt="براعم إتقان" style={{height:56,width:"auto",objectFit:"contain"}}/><span>{t("brand")}<small>{t("brandSub")}</small></span></Link><nav>{nav.map(([k,h])=><Link key={h} href={h}>{t(k)}</Link>)}<LanguageSwitcher/><LogoutButton/></nav></header>;
}
