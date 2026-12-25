"use client";
import {LANGS,isLang} from "@/lib/i18n";
import {useLang} from "./LanguageProvider";

export default function LanguageSwitcher(){
  const {lang,setLang,t}=useLang();
  return <label style={{display:"inline-flex",alignItems:"center",gap:6,background:"#fef3c7",
      borderRadius:999,padding:"4px 10px",minHeight:44,fontWeight:700,fontSize:15}}>
    <span aria-hidden="true">🌐</span>
    <select aria-label={t("language")} value={lang}
      onChange={e=>{if(isLang(e.target.value))setLang(e.target.value);}}
      style={{border:0,background:"transparent",fontFamily:"inherit",fontWeight:700,fontSize:15,
        color:"#1e3a37",cursor:"pointer",padding:"6px 2px"}}>
      {LANGS.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}
    </select>
  </label>;
}
