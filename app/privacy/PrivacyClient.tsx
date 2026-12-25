"use client";
import Link from "next/link";
import {useLang} from "@/components/LanguageProvider";
import LanguageSwitcher from "@/components/LanguageSwitcher";

const section:React.CSSProperties={marginTop:28};
const h2:React.CSSProperties={color:"#0f766e",fontSize:23,margin:"0 0 8px"};
const p:React.CSSProperties={color:"#3d3325",fontSize:17,lineHeight:2,margin:"6px 0"};

export default function PrivacyClient(){
  const {t}=useLang();
  return <main className="wrap" style={{maxWidth:820,paddingTop:40}}>
    <div style={{display:"flex",justifyContent:"flex-end",marginBottom:14}}><LanguageSwitcher/></div>
    <div style={{background:"#fff",border:"2px solid #f0d9a8",borderRadius:28,padding:"36px 30px",boxShadow:"0 12px 32px #00000014"}}>
      <div style={{textAlign:"center"}}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/baraem-itkan-logo.png" alt="براعم إتقان" style={{height:150,objectFit:"contain"}}/>
        <h1 style={{color:"#0f766e",margin:"10px 0 4px",fontSize:32}}>{t("priv.title")}</h1>
        <p className="sub" style={{margin:0}}>{t("priv.sub")}</p>
      </div>

      <section style={section}>
        <h2 style={h2}>{t("priv.h1")}</h2>
        <p style={p}>{t("priv.p1")}</p>
      </section>

      <section style={section}>
        <h2 style={h2}>{t("priv.h2")}</h2>
        <p style={p}><strong>{t("priv.teacherLead")}</strong> {t("priv.teacher")}</p>
        <p style={p}><strong>{t("priv.studentLead")}</strong> {t("priv.student")}</p>
        <p style={p}>{t("priv.none")}</p>
      </section>

      <section style={section}>
        <h2 style={h2}>{t("priv.h3")}</h2>
        <p style={p}>{t("priv.p3")}</p>
      </section>

      <section style={section}>
        <h2 style={h2}>{t("priv.h4")}</h2>
        <p style={p}>{t("priv.p4")}</p>
      </section>

      <section style={section}>
        <h2 style={h2}>{t("priv.h5")}</h2>
        <p style={p}>{t("priv.p5")}</p>
      </section>

      <section style={section}>
        <h2 style={h2}>{t("priv.h6")}</h2>
        <p style={p}>{t("priv.p6")}{" "}
          <a href="mailto:nourhigazy354@gmail.com" dir="ltr" style={{color:"#0f766e",fontWeight:700}}>nourhigazy354@gmail.com</a>
        </p>
      </section>

      <p style={{textAlign:"center",marginTop:36}}>
        <Link href="/login" className="btn">{t("login.title")}</Link>
      </p>
    </div>
    <footer>{t("footer")}</footer>
  </main>;
}
