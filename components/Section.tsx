"use client";
import CardGrid from "./CardGrid";import type {Item} from "@/lib/content";
import {useLang} from "./LanguageProvider";
export default function Section({titleKey,subKey,items}:{titleKey:string;subKey:string;items:Item[]}){
  const {t}=useLang();
  return <main className="wrap"><h1>{t(titleKey)}</h1><p className="sub">{t(subKey)}</p><CardGrid items={items}/></main>;
}
