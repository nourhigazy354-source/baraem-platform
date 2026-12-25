"use client";
import type {Item} from "@/lib/content";
import {useLang} from "./LanguageProvider";
import {getTeacher} from "@/lib/session";
import {useEffect,useState} from "react";

// روابط بطاقات الأقسام تحمل اسم الطالب (إن كُتب) وبريد المعلمة المسجلة t=
// حتى تصل النتيجة للوحتها، مثل روابط لوحة التحكم تماماً.
export default function CardGrid({items,studentName=""}:{items:Item[];studentName?:string}){
  const {t}=useLang();
  const [teacher,setTeacher]=useState({email:"",name:""});
  useEffect(()=>{const th=getTeacher();setTeacher({email:th.email,name:th.name});},[]);
  const href=(i:Item)=>{
    if(!i.href.startsWith("/play/")&&!i.href.startsWith("/exam/"))return i.href;
    const q=new URLSearchParams();
    if(studentName.trim())q.set("name",studentName.trim());
    if(teacher.email)q.set("t",teacher.email);
    if(teacher.name)q.set("tn",teacher.name);
    return i.href+(q.toString()?`?${q}`:"");
  };
  return <div className="grid">{items.map(i=><a key={i.id} className="card" href={href(i)}><div className="emoji">{i.emoji}</div>{i.tag&&<span className="tag">{t("tag."+i.tag)}</span>}<h3>{t(`item.${i.id}.t`)}</h3><p>{t(`item.${i.id}.d`)}</p><span className="btn">{t("open")}</span></a>)}</div>;
}
