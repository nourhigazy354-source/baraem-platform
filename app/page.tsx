"use client";
import Link from "next/link";import CardGrid from "@/components/CardGrid";import {games} from "@/lib/content";
import {useLang} from "@/components/LanguageProvider";
export default function Home(){
  const {t}=useLang();
  return <main className="wrap"><section className="hero"><div style={{fontSize:56}}>🌿📖⭐</div><h1>{t("brand")}</h1><p className="sub">{t("home.heroSub")}</p><p><Link className="btn" href="/dashboard">{t("home.openDashboard")}</Link>{" "}<Link className="btn" style={{background:"#d97706"}} href="/games">{t("home.browseGames")}</Link></p></section><div className="steps"><div className="step"><div className="emoji">👩‍🏫</div><b>{t("home.step1t")}</b><p>{t("home.step1p")}</p></div><div className="step"><div className="emoji">🔗</div><b>{t("home.step2t")}</b><p>{t("home.step2p")}</p></div><div className="step"><div className="emoji">⭐</div><b>{t("home.step3t")}</b><p>{t("home.step3p")}</p></div></div><h2>{t("home.ourGames")}</h2><CardGrid items={games}/></main>;
}
