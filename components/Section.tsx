"use client";
import {useState} from "react";
import CardGrid from "./CardGrid";import type {Item} from "@/lib/content";
import {useLang} from "./LanguageProvider";
export default function Section({titleKey,subKey,items,tool}:{titleKey:string;subKey:string;items:Item[];tool?:React.ReactNode}){
  const {t}=useLang();
  const [studentName,setStudentName]=useState("");
  return <main className="wrap"><h1>{t(titleKey)}</h1><p className="sub">{t(subKey)}</p>
    {tool}
    <div style={{marginTop:28}}>
      <label style={{fontWeight:900,display:"block",marginBottom:8}}>{t("sec.studentNameLabel")}</label>
      <input value={studentName} onChange={e=>setStudentName(e.target.value)}
        placeholder={t("dash.studentName")} aria-label={t("dash.studentName")}
        style={{width:"min(380px,100%)",fontSize:18,padding:12,borderRadius:14,border:"2px solid #14b8a6",fontFamily:"inherit",textAlign:"center"}}/>
      <p className="sub" style={{fontSize:15,marginTop:6}}>{t("sec.linksHint")}</p>
    </div>
    <CardGrid items={items} studentName={studentName}/></main>;
}
