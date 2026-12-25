"use client";
import {Suspense,useEffect,useRef,useState} from "react";
import {useParams,useSearchParams} from "next/navigation";
import {useLang} from "@/components/LanguageProvider";
import {decodePayload,fetchTeacherItem,type CustomExam} from "@/lib/teacher-items";

const SB_URL=process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

type Q={q:string;choices?:string[];answer?:number;model?:string};
type Exam={title:string;emoji:string;qs:Q[]};
const EXAMS:Record<string,Exam>={
 "juz-amma":{title:"امتحان جزء عمّ",emoji:"📖",qs:[
  {q:"أَكْمِلِ الْآيَةَ: ﴿قُلْ هُوَ اللَّهُ ___﴾",choices:["أَحَدٌ","الصَّمَدُ","الْكَوْثَرُ"],answer:0},
  {q:"أَكْمِلِ الْآيَةَ: ﴿لَمْ يَلِدْ وَلَمْ ___﴾",choices:["يُقُلْ","يُولَدْ","يَنَمْ"],answer:1},
  {q:"﴿إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ﴾ مِنْ سُورَةِ ___",choices:["الْعَصْرِ","الْفِيلِ","الْكَوْثَرِ"],answer:2},
  {q:"أَكْمِلِ الْآيَةَ: ﴿وَمِنْ شَرِّ غَاسِقٍ إِذَا ___﴾",choices:["وَقَبَ","طَلَعَ","غَابَ"],answer:0},
  {q:"﴿وَالْعَصْرِ ۝ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ﴾ مِنْ سُورَةِ ___",choices:["الْهُمَزَةِ","الْعَصْرِ","الْقَارِعَةِ"],answer:1},
  {q:"أَكْمِلِ الْآيَةَ: ﴿أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ ___﴾",choices:["الْفِيلِ","الْكَهْفِ","السَّبْتِ"],answer:0},
  {q:"مَا أَوَّلُ سُورَةٍ فِي جُزْءِ عَمَّ؟",choices:["سُورَةُ النَّاسِ","سُورَةُ النَّبَإِ","سُورَةُ الْفَاتِحَةِ"],answer:1},
  {q:"أَكْمِلِ الْآيَةَ: ﴿قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا ___﴾",choices:["خَلَقَ","عَمِلَ","قَالَ"],answer:0},
  {q:"كَمْ عَدَدُ سُوَرِ جُزْءِ عَمَّ؟",choices:["٣٠ سُورَةً","٣٧ سُورَةً","٤٠ سُورَةً"],answer:1},
  {q:"اِكْتُبْ آيَةً تَحْفَظُهَا مِنْ جُزْءِ عَمَّ:",model:"آية صحيحة من جزء عمّ (تصححها المعلمة)"},
 ]},
 "adab":{title:"امتحان الآداب — الشرب والنوم",emoji:"💧🌙",qs:[
  {q:"مَاذَا أَقُولُ قَبْلَ أَنْ أَشْرَبَ الْمَاءَ؟",choices:["بِسْمِ اللهِ","الْحَمْدُ لِلَّهِ","السَّلَامُ عَلَيْكُمْ"],answer:0},
  {q:"بِأَيِّ يَدٍ أَشْرَبُ الْمَاءَ؟",choices:["بِيَدِي الْيُسْرَى","بِيَدِي الْيُمْنَى","بِأَيِّ يَدٍ"],answer:1},
  {q:"كَمْ دُفْعَةً أَشْرَبُ الْمَاءَ؟",choices:["دُفْعَةً وَاحِدَةً","ثَلَاثَ دُفَعَاتٍ","عَشْرَ دُفَعَاتٍ"],answer:1},
  {q:"مَاذَا أَقُولُ بَعْدَ أَنْ أَشْرَبَ؟",choices:["بِسْمِ اللهِ","أَسْتَغْفِرُ اللهَ","الْحَمْدُ لِلَّهِ"],answer:2},
  {q:"لِمَنْ أُقَدِّمُ الْمَاءَ أَوَّلًا؟",choices:["لِلْكَبِيرِ وَالصَّغِيرِ مَعًا","لِنَفْسِي أَوَّلًا","لَا أُقَدِّمُهُ لِأَحَدٍ"],answer:0},
  {q:"مَاذَا أَفْعَلُ قَبْلَ النَّوْمِ؟",choices:["أَلْعَبُ بِالْهَاتِفِ","أَتَوَضَّأُ","آكُلُ الْحَلْوَى"],answer:1},
  {q:"مَا السُّوَرُ الَّتِي أَقْرَؤُهَا قَبْلَ النَّوْمِ؟",choices:["الْإِخْلَاصُ وَالْفَلَقُ وَالنَّاسُ","الْبَقَرَةُ كَامِلَةً","الْكَهْفُ"],answer:0},
  {q:"اِكْتُبْ دُعَاءَ النَّوْمِ:",model:"بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا"},
 ]},
 "letters":{title:"امتحان الحروف والقراءة",emoji:"🔤",qs:[
  {q:"مَا الْحَرْفُ الْأَوَّلُ فِي كَلِمَةِ «بَاب»؟",choices:["ب","ا","م"],answer:0},
  {q:"أَيُّ كَلِمَةٍ تَبْدَأُ بِحَرْفِ «س»؟",choices:["قَمَر","سَمَكَة","بَاب"],answer:1},
  {q:"مَا الْحَرْفُ الْأَخِيرُ فِي كَلِمَةِ «قَلَم»؟",choices:["ق","ل","م"],answer:2},
  {q:"أَكْمِلِ الْكَلِمَةَ: بَـ ـاب",choices:["ا","و","ي"],answer:0},
  {q:"مَا هَذَا الْحَرْفُ؟ «ع»",choices:["غ","ع","ح"],answer:1},
  {q:"كَلِمَةُ «نُور» تَبْدَأُ بِحَرْفِ ___",choices:["ر","و","ن"],answer:2},
  {q:"أَيُّ كَلِمَةٍ فِيهَا حَرْفُ «ت»؟",choices:["كِتَاب","قَمَر","بَاب"],answer:0},
  {q:"اِكْتُبْ كَلِمَةً تَبْدَأُ بِحَرْفِ «ب»:",model:"كلمة صحيحة تبدأ بحرف ب (تصححها المعلمة)"},
 ]},
};

async function post(body:Record<string,unknown>):Promise<boolean>{
  if(!SB_URL||!SB_KEY)return false;
  try{
    const r=await fetch(`${SB_URL}/rest/v1/results`,{method:"POST",
      headers:{apikey:SB_KEY,Authorization:`Bearer ${SB_KEY}`,"Content-Type":"application/json",Prefer:"return=minimal"},
      body:JSON.stringify(body)});
    return r.ok;
  }catch{return false;}
}

function ExamPage(){
  const {t}=useLang();
  const slug=String(useParams().slug||"");
  const search=useSearchParams();
  // امتحان خاص من منشئ الأسئلة: ?id= من قاعدة البيانات أو ?d= مرمّز في الرابط
  const [custom,setCustom]=useState<Exam|null>(null);
  const [customState,setCustomState]=useState<"loading"|"ok"|"notfound">("loading");
  useEffect(()=>{
    if(slug!=="custom")return;
    let cancelled=false;
    (async()=>{
      const encoded=search.get("d")||"";
      const fromLink=encoded?decodePayload<CustomExam>(encoded):null;
      if(fromLink?.qs?.length){
        if(!cancelled){setCustom({title:fromLink.title,emoji:fromLink.emoji||"📝",qs:fromLink.qs});setCustomState("ok");}
        return;
      }
      const item=search.get("id")?await fetchTeacherItem<CustomExam>(search.get("id")!):null;
      if(cancelled)return;
      if(item?.payload?.qs?.length){
        setCustom({title:item.payload.title,emoji:item.payload.emoji||"📝",qs:item.payload.qs});
        setCustomState("ok");
      }else setCustomState("notfound");
    })();
    return ()=>{cancelled=true;};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[slug]);
  const foundExam=slug==="custom"?custom:EXAMS[slug];
  const exam:Exam=foundExam??{title:"",emoji:"📝",qs:[]};
  const preset=(search.get("name")||"").trim();
  const teacher=(search.get("t")||"").trim().toLowerCase();
  const [name,setName]=useState(preset);
  const [picked,setPicked]=useState<Record<number,number>>({});
  const [written,setWritten]=useState<Record<number,string>>({});
  const [state,setState]=useState<"open"|"sending"|"done"|"error">("open");
  const [warned,setWarned]=useState(false); // تنبيه داخل الصفحة (confirm قد لا يظهر داخل واتساب)
  const qRefs=useRef<(HTMLElement|null)[]>([]);

  if(slug==="custom"&&customState==="loading")return <main className="wrap" style={{textAlign:"center"}}><p className="sub">{t("exam.loading")}</p></main>;
  if(!foundExam)return <main className="wrap" style={{textAlign:"center"}}>
    <div style={{fontSize:64}}>🌿</div><h1>{t("exam.notFound")}</h1>
    <p className="sub">{t("exam.askTeacher")}</p></main>;

  const answered=(i:number)=>exam.qs[i].choices?picked[i]!==undefined:(written[i]||"").trim()!=="";

  async function submit(force=false){
    const student=name.trim();
    if(!student){setWarned(true);window.scrollTo({top:0,behavior:"smooth"});return;}
    const missingIdx=exam.qs.map((_,i)=>i).filter(i=>!answered(i));
    if(missingIdx.length>0&&!force){
      setWarned(true);
      qRefs.current[missingIdx[0]]?.scrollIntoView({behavior:"smooth",block:"center"});
      return;
    }
    setState("sending");
    let score=0;
    const answers=exam.qs.map((q,i)=>{
      if(q.choices){
        const given=picked[i]!==undefined?q.choices[picked[i]]:"";
        const correct=q.choices[q.answer??0];
        if(given===correct)score++;
        return {q:q.q,given,correct,type:"mcq"};
      }
      return {q:q.q,given:(written[i]||"").trim(),correct:q.model||"",type:"written"};
    });
    const total=exam.qs.length;
    const base={student_name:student,game_slug:slug==="custom"?"exam-custom"+(search.get("id")?"-"+search.get("id")!.slice(0,8):""):"exam-"+slug,score,total};
    const variants:Record<string,unknown>[]=[];
    if(teacher)variants.push({...base,answers,teacher_email:teacher});
    variants.push({...base,answers});
    if(teacher)variants.push({...base,teacher_email:teacher});
    variants.push(base); // answers/teacher_email columns may not exist yet
    let ok=false;
    for(const v of variants){ok=await post(v);if(ok)break;}
    setState(ok?"done":"error");
  }

  if(state==="done")return <main className="wrap" style={{textAlign:"center",paddingTop:70}}>
    <div style={{fontSize:80}}>🎉⭐🌸</div>
    <h1 style={{color:"#0f766e"}}>{t("exam.doneTitle",{name:name.trim()})}</h1>
    <p className="sub" style={{fontSize:22}}>{t("exam.doneText")}<br/>{t("exam.doneText2")}</p>
  </main>;

  const locked=state==="sending";
  return <main className="wrap" style={{maxWidth:760}}>
    <div style={{textAlign:"center"}}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/baraem-itkan-logo.png" alt="براعم إتقان" style={{height:96,objectFit:"contain"}}/>
      <div style={{fontSize:52}}>{exam.emoji}</div>
      <h1 dir="rtl" lang="ar" style={{color:"#0f766e",margin:"6px 0"}}>{slug==="custom"?exam.title:t("exam."+slug)}</h1>
      {preset
        ?<p style={{fontSize:24,fontWeight:900}}>{t("exam.ofStudent",{name:preset})}</p>
        :<p><input value={name} onChange={e=>setName(e.target.value)} placeholder={t("exam.writeYourName")}
            style={{fontSize:20,padding:12,borderRadius:14,border:"2px solid #14b8a6",fontFamily:"inherit",textAlign:"center",width:"min(340px,90%)"}}/></p>}
      <p className="sub">{t("exam.intro")}</p>
    </div>

    <fieldset disabled={locked} style={{border:0,margin:0,padding:0}}>
    {exam.qs.map((q,i)=><section key={i} ref={el=>{qRefs.current[i]=el;}} className="card"
      style={{marginTop:18,...(warned&&!answered(i)?{border:"3px solid #dc2626",background:"#fef2f2"}:{})}}>
      <h3 style={{fontSize:21,lineHeight:1.8,margin:"4px 0 12px"}}>{t("exam.questionN",{i:i+1})} <span dir="rtl" lang="ar">{q.q}</span>
        {warned&&!answered(i)&&<span style={{display:"inline-block",marginInlineStart:10,background:"#dc2626",color:"#fff",
          fontSize:15,fontWeight:900,padding:"3px 12px",borderRadius:999,verticalAlign:"middle"}}>{t("exam.missingBadge")}</span>}</h3>
      {q.choices
        ?<div style={{display:"grid",gap:10}}>{q.choices.map((c,j)=>
          <label key={j} style={{display:"flex",gap:10,alignItems:"center",fontSize:19,padding:"12px 14px",borderRadius:14,cursor:"pointer",
            border:`2px solid ${picked[i]===j?"#0f766e":"#f0d9a8"}`,background:picked[i]===j?"#ccfbf1":"#fffdf7"}}>
            <input type="radio" name={`q${i}`} checked={picked[i]===j} onChange={()=>setPicked({...picked,[i]:j})}
              style={{width:22,height:22,accentColor:"#0f766e"}}/><span dir="rtl" lang="ar">{c}</span>
          </label>)}</div>
        :<input value={written[i]||""} onChange={e=>setWritten({...written,[i]:e.target.value})}
            placeholder={t("exam.writeAnswer")}
            style={{width:"100%",fontSize:20,padding:14,borderRadius:14,border:"2px solid #14b8a6",fontFamily:"inherit"}}/>}
    </section>)}
    </fieldset>

    {state==="error"&&<p className="note" style={{marginTop:20,textAlign:"center",fontSize:18}}>
      {t("exam.error")}</p>}
    {warned&&(!name.trim()||exam.qs.some((_,i)=>!answered(i)))&&<div role="alert" className="note"
      style={{marginTop:24,textAlign:"center",fontSize:20,fontWeight:800,border:"3px solid #dc2626",background:"#fef2f2",color:"#7f1d1d"}}>
      {!name.trim()?t("exam.alertName"):t("exam.confirmMissing",{n:exam.qs.filter((_,i)=>!answered(i)).length})}
      {name.trim()&&<div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap",marginTop:14}}>
        <button type="button" className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit",fontSize:19,padding:"12px 26px"}}
          onClick={()=>{const i=exam.qs.findIndex((_,j)=>!answered(j));qRefs.current[i]?.scrollIntoView({behavior:"smooth",block:"center"});}}>
          {t("exam.keepAnswering")}</button>
        <button type="button" disabled={locked} onClick={()=>submit(true)}
          style={{border:"2px solid #dc2626",background:"#fff",color:"#b91c1c",cursor:"pointer",fontFamily:"inherit",
            fontSize:19,fontWeight:900,padding:"12px 26px",borderRadius:999}}>{t("exam.sendAnyway")}</button>
      </div>}
    </div>}
    <div style={{textAlign:"center",margin:"34px 0 50px"}}>
      <button onClick={()=>submit()} disabled={locked} className="btn"
        style={{border:0,cursor:locked?"wait":"pointer",fontFamily:"inherit",fontSize:26,padding:"16px 54px",opacity:locked?.6:1}}>
        {locked?t("exam.sending"):t("exam.finished")}
      </button>
    </div>
  </main>;
}

function Loading(){const {t}=useLang();return <main className="wrap" style={{textAlign:"center"}}><p className="sub">{t("exam.loading")}</p></main>;}
export default function Page(){
  return <Suspense fallback={<Loading/>}>
    <ExamPage/></Suspense>;
}
