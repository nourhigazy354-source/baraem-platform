"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useLang} from "@/components/LanguageProvider";
import {getSession} from "@/lib/session";

const stars=[["6%","12%",0],["14%","30%",.6],["88%","14%",.3],["80%","34%",.9],["24%","8%",1.2],["68%","10%",.4],["94%","44%",1.5],["4%","52%",1.1]];
const bubbles=[["10%",46,0],["20%",30,2.4],["84%",54,1.2],["74%",34,3.6],["92%",26,5],["30%",22,6.2]];
const sprouts=["🌱","🌿","🌱","🌷","🌱","🌿","🌱"];

export default function Home(){
  const {t}=useLang();
  const [authed,setAuthed]=useState(false);
  useEffect(()=>{setAuthed(Boolean(getSession()));},[]);
  return <main className="wrap homeWrap"><section className="hero liveHero" aria-label={t("home.welcome")}>
    <div className="liveSky" aria-hidden="true">
      <div className="liveSun">☀️</div>
      <div className="liveCloud c1">☁️</div><div className="liveCloud c2">☁️</div><div className="liveCloud c3">☁️</div>
      {stars.map(([l,top,d],i)=><span key={i} className="liveStar" style={{left:l,top,animationDelay:`${d}s`}}>⭐</span>)}
      {bubbles.map(([l,s,d],i)=><span key={i} className="liveBubble" style={{left:l,width:s,height:s,animationDelay:`${d}s`}}/>)}
      <div className="liveGround">{sprouts.map((s,i)=><span key={i} style={{animationDelay:`${i*.35}s`}}>{s}</span>)}</div>
    </div>
    <img className="liveLogo" src="/baraem-itkan-logo.png" alt="براعم إتقان"/>
    <h1>{t("home.welcome")}</h1>
    <p className="sub">{t("home.heroSub")}</p>
    {authed
      ? <Link className="btn liveLogin" href="/dashboard">📊 {t("nav.dashboard")}</Link>
      : <Link className="btn liveLogin" href="/login">👩‍🏫 {t("login.title")}</Link>}
  </section></main>;
}
