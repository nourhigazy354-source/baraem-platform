"use client";
import {createContext,useCallback,useContext,useEffect,useState} from "react";
import {LANG_KEY,isLang,translate,type Lang} from "@/lib/i18n";

type Ctx={lang:Lang;setLang:(l:Lang)=>void;t:(key:string,vars?:Record<string,string|number>)=>string};
const LanguageContext=createContext<Ctx>({lang:"ar",setLang:()=>{},t:(k,v)=>translate("ar",k,v)});

export function useLang(){return useContext(LanguageContext);}

export default function LanguageProvider({children}:{children:React.ReactNode}){
  const [lang,setLangState]=useState<Lang>("ar");
  useEffect(()=>{
    let saved:string|null=null;
    try{saved=localStorage.getItem(LANG_KEY);}catch{}
    if(isLang(saved))setLangState(saved);
  },[]);
  useEffect(()=>{
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  },[lang]);
  const setLang=useCallback((l:Lang)=>{
    setLangState(l);
    try{localStorage.setItem(LANG_KEY,l);}catch{}
  },[]);
  const t=useCallback((key:string,vars?:Record<string,string|number>)=>translate(lang,key,vars),[lang]);
  return <LanguageContext.Provider value={{lang,setLang,t}}>{children}</LanguageContext.Provider>;
}
