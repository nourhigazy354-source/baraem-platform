"use client";
import type {Item} from "@/lib/content";
import {useLang} from "./LanguageProvider";
export default function CardGrid({items}:{items:Item[]}){
  const {t}=useLang();
  return <div className="grid">{items.map(i=><a key={i.id} className="card" href={i.href}><div className="emoji">{i.emoji}</div>{i.tag&&<span className="tag">{t("tag."+i.tag)}</span>}<h3>{t(`item.${i.id}.t`)}</h3><p>{t(`item.${i.id}.d`)}</p><span className="btn">{t("open")}</span></a>)}</div>;
}
