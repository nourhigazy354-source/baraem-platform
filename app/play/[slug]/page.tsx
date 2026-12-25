"use client";
import {useEffect,useRef,useState} from "react";
import {useParams,useSearchParams} from "next/navigation";
import {Suspense} from "react";

const SB_URL=process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
async function saveResult(student_name:string,game_slug:string,score:number,total:number,teacher_email:string):Promise<boolean>{
  if(!SB_URL||!SB_KEY)return false;
  const post=async(body:Record<string,unknown>)=>{
    try{
      const r=await fetch(`${SB_URL}/rest/v1/results`,{method:"POST",headers:{apikey:SB_KEY,Authorization:`Bearer ${SB_KEY}`,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(body)});
      return r.ok;
    }catch{return false;}
  };
  const base={student_name,game_slug,score,total};
  if(teacher_email&&await post({...base,teacher_email}))return true;
  return post(base); // retry without teacher_email if column missing
}

type Q={q:string;choices:string[];answer:number};
const QUIZZES:Record<string,{title:string;emoji:string;qs:Q[]}>={
 "adab-shurb":{title:"لُعْبَةُ آدَابِ الشُّرْبِ",emoji:"💧",qs:[
  {q:"مَاذَا أَقُولُ قَبْلَ أَنْ أَشْرَبَ الْمَاءَ؟",choices:["بِسْمِ اللهِ","الْحَمْدُ لِلَّهِ","السَّلَامُ عَلَيْكُمْ"],answer:0},
  {q:"بِأَيِّ يَدٍ أَشْرَبُ الْمَاءَ؟",choices:["بِيَدِي الْيُسْرَى","بِيَدِي الْيُمْنَى","بِيَدَيَّ مَعًا"],answer:1},
  {q:"كَمْ دُفْعَةً أَشْرَبُ الْمَاءَ؟",choices:["دُفْعَةً وَاحِدَةً","ثَلَاثَ دُفَعَاتٍ","عَشْرَ دُفَعَاتٍ"],answer:1},
  {q:"مَاذَا أَقُولُ بَعْدَ أَنْ أَشْرَبَ؟",choices:["بِسْمِ اللهِ","الْحَمْدُ لِلَّهِ","أَسْتَغْفِرُ اللهَ"],answer:1},
  {q:"لِمَنْ أُقَدِّمُ الْمَاءَ أَوَّلًا؟",choices:["لِلْكَبِيرِ وَالصَّغِيرِ مَعًا","لِنَفْسِي أَوَّلًا","لَا أُقَدِّمُهُ لِأَحَدٍ"],answer:0},
 ]},
 "juz-amma":{title:"خَرِيطَةُ كَنْزِ جُزْءِ عَمَّ",emoji:"🗺️",qs:[
  {q:"أَكْمِلِ الْآيَةَ: قُلْ هُوَ اللَّهُ ___",choices:["أَحَدٌ","الصَّمَدُ","كُفُوًا أَحَدٌ"],answer:0},
  {q:"«لَمْ يَلِدْ وَلَمْ يُولَدْ» مِنْ سُورَةِ ___",choices:["الْفَلَقِ","الْإِخْلَاصِ","الْكَوْثَرِ"],answer:1},
  {q:"أَكْمِلِ الْآيَةَ: قُلْ أَعُوذُ بِرَبِّ ___",choices:["النَّاسِ","الْفَلَقِ","الْعَالَمِينَ"],answer:1},
  {q:"«وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ» مِنْ سُورَةِ ___",choices:["الْعَصْرِ","الْفِيلِ","الْفَلَقِ"],answer:2},
  {q:"أَكْمِلِ الْآيَةَ: إِنَّا أَعْطَيْنَاكَ ___",choices:["الْكَوْثَرَ","النَّصْرَ","الْفَتْحَ"],answer:0},
  {q:"«فَصَلِّ لِرَبِّكَ وَانْحَرْ» مِنْ سُورَةِ ___",choices:["الْإِخْلَاصِ","الْكَوْثَرِ","الْعَصْرِ"],answer:1},
  {q:"أَكْمِلِ الْآيَةَ: وَالْعَصْرِ ۝ إِنَّ الْإِنْسَانَ لَفِي ___",choices:["خُسْرٍ","نَعِيمٍ","سَلَامٍ"],answer:0},
  {q:"«أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ» هَذِهِ بِدَايَةُ سُورَةِ ___",choices:["الْفِيلِ","قُرَيْشٍ","الْهُمَزَةِ"],answer:0},
 ]},
};
const CHALLENGES=["اِقْرَأْ سُورَةَ الْإِخْلَاصِ","قُلْ بِسْمِ اللهِ بِصَوْتٍ جَمِيلٍ","عُدَّ مِنْ وَاحِدٍ إِلَى عَشَرَةٍ","اِقْرَأْ سُورَةَ الْفَلَقِ","قُلْ الْحَمْدُ لِلَّهِ ثَلَاثَ مَرَّاتٍ","اِقْرَأْ سُورَةَ النَّاسِ","قُلْ سُبْحَانَ اللهِ وَبِحَمْدِهِ","اِقْرَأْ سُورَةَ الْكَوْثَرِ","اِذْكُرْ آدَابَ الشُّرْبِ","اِقْرَأْ سُورَةَ الْعَصْرِ","قُلْ أَسْتَغْفِرُ اللهَ الْعَظِيمَ","اِبْتَسِمْ وَقُلْ أَنَا بَطَلُ الْقُرْآنِ"];
const TAARUF_F=["مَا اسْمُكِ وَكُنْيَتُكِ؟","كَمْ عُمْرُكِ؟","مِنْ أَيْنَ أَنْتِ؟","مَا طَعَامُكِ الْمُفَضَّلُ؟","مَا أَكْثَرُ رَسْمَةٍ تُحِبِّينَ أَنْ تَرْسُمِيهَا؟","مَا لَوْنُكِ الْمُفَضَّلُ؟","مَا سُورَتُكِ الْمُفَضَّلَةُ؟","مَا لُعْبَتُكِ الْمُفَضَّلَةُ؟"];
const TAARUF_M=["مَا اسْمُكَ وَكُنْيَتُكَ؟","كَمْ عُمْرُكَ؟","مِنْ أَيْنَ أَنْتَ؟","مَا طَعَامُكَ الْمُفَضَّلُ؟","مَا أَكْثَرُ رَسْمَةٍ تُحِبُّ أَنْ تَرْسُمَهَا؟","مَا لَوْنُكَ الْمُفَضَّلُ؟","مَا سُورَتُكَ الْمُفَضَّلَةُ؟","مَا لُعْبَتُكَ الْمُفَضَّلَةُ؟"];
const TITLES:Record<string,string>={"taaruf-girls":"لُعْبَةُ التَّعَارُفِ 🌸","taaruf-boys":"لُعْبَةُ التَّعَارُفِ 🧢","challenge-wheel":"عَجَلَةُ التَّحَدِّي الْقُرْآنِيَّةِ 🎡","juz-amma":"خَرِيطَةُ كَنْزِ جُزْءِ عَمَّ 🗺️","adab-shurb":"لُعْبَةُ آدَابِ الشُّرْبِ 💧"};

function PlayInner(){
  const params=useParams();const slug=String(params.slug||"");
  const search=useSearchParams();
  const preset=(search.get("name")||"").trim();
  const teacher=(search.get("t")||"").trim().toLowerCase();
  const [name,setName]=useState(preset);
  const [started,setStarted]=useState(false);
  const [done,setDone]=useState(false);
  const [score,setScore]=useState(0);
  const [saved,setSaved]=useState<boolean|null>(null);
  const savedRef=useRef(false);
  const isTaaruf=slug.startsWith("taaruf");
  const female=slug==="taaruf-girls";
  const quiz=QUIZZES[slug];
  const total=quiz?quiz.qs.length:slug==="challenge-wheel"?CHALLENGES.length:isTaaruf?(female?TAARUF_F:TAARUF_M).length:0;

  async function finish(finalScore:number){
    setScore(finalScore);setDone(true);
    if(!savedRef.current){savedRef.current=true;setSaved(await saveResult(name.trim()||"بدون اسم",slug,finalScore,total,teacher));}
  }
  if(!TITLES[slug])return <main className="wrap" style={{textAlign:"center"}}><h1>هذه اللعبة غير موجودة 🌸</h1></main>;

  return <main className="wrap" style={{maxWidth:760}}>
    <div style={{textAlign:"center"}}><img src="/baraem-itkan-logo.jpg" alt="براعم إتقان" style={{height:96,objectFit:"contain"}}/><h1 style={{color:"#0f766e"}}>{TITLES[slug]}</h1></div>
    {!started&&<div className="note" style={{textAlign:"center"}}>
      {preset?<><h2>أَهْلًا وَسَهْلًا بِكَ يَا {preset} 🌟</h2><p className="sub">معلمتك أرسلت لك هذه اللعبة خصيصًا لك!</p></>:<><h2>أَهْلًا وَسَهْلًا 🌟</h2><p className="sub">اكتب اسمك ثم ابدأ اللعب</p>
      <input value={name} onChange={e=>setName(e.target.value)} placeholder="اسم الطالب / الطالبة" style={{fontSize:20,padding:12,borderRadius:14,border:"2px solid #14b8a6",width:"90%",textAlign:"center",fontFamily:"inherit"}}/></>}
      <p><button className="btn" style={{border:0,cursor:"pointer",fontSize:22,fontFamily:"inherit"}} disabled={!name.trim()} onClick={()=>setStarted(true)}>▶ ابْدَأِ اللَّعِبَ</button></p>
    </div>}
    {started&&!done&&quiz&&<Quiz qs={quiz.qs} onFinish={finish}/>}
    {started&&!done&&slug==="challenge-wheel"&&<Wheel items={CHALLENGES} actionLabel="أنجزت التحدي ⭐" onFinish={finish}/>}
    {started&&!done&&isTaaruf&&<Taaruf female={female} name={name} onFinish={finish}/>}
    {done&&<div className="note" style={{textAlign:"center"}}>
      <div style={{fontSize:64}}>🎉⭐👑</div>
      <h2>أَحْسَنْتَ يَا {name} يَا بَطَلُ!</h2>
      <p style={{fontSize:24}}>نتيجتك: {score} من {total} ⭐</p>
      <p>{"⭐".repeat(Math.max(1,Math.round(score/Math.max(1,total)*5)))}</p>
      {saved===true&&<p style={{color:"#0f766e",fontWeight:900,fontSize:20}}>وصلت نتيجتك لمعلمتك 🌸</p>}
      {saved===false&&<p>أحسنت! أخبر معلمتك أنك أنهيت اللعبة 🌸</p>}
      {saved===null&&<p>جارٍ إرسال نتيجتك لمعلمتك…</p>}
    </div>}
  </main>;
}

function Quiz({qs,onFinish}:{qs:Q[];onFinish:(s:number)=>void}){
  const [i,setI]=useState(0);const [score,setScore]=useState(0);const [picked,setPicked]=useState<number|null>(null);
  const q=qs[i];
  function pick(c:number){if(picked!==null)return;setPicked(c);const ns=score+(c===q.answer?1:0);setScore(ns);
    setTimeout(()=>{setPicked(null);if(i+1>=qs.length)onFinish(ns);else setI(i+1);},1100);}
  return <div className="note" style={{textAlign:"center"}}>
    <p>السؤال {i+1} من {qs.length} &nbsp; {"⭐".repeat(score)}</p>
    <h2 style={{fontSize:30,lineHeight:1.8}}>{q.q}</h2>
    <div style={{display:"grid",gap:12}}>{q.choices.map((c,idx)=>
      <button key={idx} onClick={()=>pick(idx)} style={{fontSize:22,padding:16,borderRadius:16,cursor:"pointer",fontFamily:"inherit",fontWeight:700,border:"2px solid #14b8a6",
        background:picked===null?"#fff":idx===q.answer?"#bbf7d0":idx===picked?"#fecaca":"#fff"}}>{c}{picked!==null&&idx===q.answer?" ✅":""}{picked===idx&&idx!==q.answer?" ❌":""}</button>)}
    </div>
    {picked!==null&&<p style={{fontSize:22,fontWeight:900}}>{picked===q.answer?"أَحْسَنْتَ! 🎉":"لَا بَأْسَ، حَاوِلْ فِي السُّؤَالِ الْقَادِمِ 🌸"}</p>}
  </div>;
}

function Wheel({items,actionLabel,onFinish}:{items:string[];actionLabel:string;onFinish:(s:number)=>void}){
  const [rot,setRot]=useState(0);const [current,setCurrent]=useState<string|null>(null);
  const [doneCount,setDoneCount]=useState(0);const [spinning,setSpinning]=useState(false);
  const colors=["#fde68a","#99f6e4","#fbcfe8","#bfdbfe","#ddd6fe","#fed7aa"];
  const seg=360/items.length;
  const bg=`conic-gradient(${items.map((_,i)=>`${colors[i%colors.length]} ${i*seg}deg ${(i+1)*seg}deg`).join(",")})`;
  function spin(){if(spinning)return;setSpinning(true);setCurrent(null);
    const idx=Math.floor(Math.random()*items.length);
    const target=rot+1440+(360-idx*seg-seg/2)-(rot%360);
    setRot(target);
    setTimeout(()=>{setCurrent(items[idx]);setSpinning(false);},2600);}
  return <div style={{textAlign:"center"}}>
    <div style={{fontSize:34}}>▼</div>
    <div style={{width:300,height:300,maxWidth:"85vw",aspectRatio:"1",margin:"auto",borderRadius:"50%",background:bg,border:"8px solid #0f766e",transform:`rotate(${rot}deg)`,transition:"transform 2.5s cubic-bezier(.15,.9,.25,1)",position:"relative"}}>
      {items.map((_,i)=><span key={i} style={{position:"absolute",top:"50%",left:"50%",fontSize:22,transform:`rotate(${i*seg+seg/2}deg) translateY(-118px) translateX(-50%)`,transformOrigin:"0 0"}}>⭐</span>)}
    </div>
    <p style={{fontSize:20}}>نجومك: {"⭐".repeat(doneCount)} ({doneCount}/{items.length})</p>
    {!current&&<button className="btn" style={{border:0,cursor:"pointer",fontSize:22,fontFamily:"inherit"}} disabled={spinning} onClick={spin}>{spinning?"تدور… 🎡":"🎡 أَدِرِ الْعَجَلَةَ"}</button>}
    {current&&<div className="note"><h2 style={{fontSize:28,lineHeight:1.8}}>{current}</h2>
      <button className="btn" style={{border:0,cursor:"pointer",fontSize:20,fontFamily:"inherit"}} onClick={()=>{const n=doneCount+1;setDoneCount(n);setCurrent(null);if(n>=items.length)onFinish(n);}}>{actionLabel}</button>
      {" "}<button className="btn" style={{border:0,cursor:"pointer",fontSize:20,fontFamily:"inherit",background:"#d97706"}} onClick={()=>onFinish(doneCount)}>إنهاء اللعبة 🏁</button>
    </div>}
    {!current&&doneCount>0&&<p><button className="btn" style={{border:0,cursor:"pointer",fontFamily:"inherit",background:"#d97706"}} onClick={()=>onFinish(doneCount)}>إنهاء اللعبة 🏁</button></p>}
  </div>;
}

function Taaruf({female,name,onFinish}:{female:boolean;name:string;onFinish:(s:number)=>void}){
  const qs=female?TAARUF_F:TAARUF_M;
  const [i,setI]=useState(0);const [circle,setCircle]=useState("");const [photo,setPhoto]=useState<string|null>(null);
  const canvasRef=useRef<HTMLCanvasElement>(null);
  function onPhoto(e:React.ChangeEvent<HTMLInputElement>){const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>setPhoto(String(r.result));r.readAsDataURL(f);}
  function download(){
    const c=canvasRef.current;if(!c)return;const x=c.getContext("2d");if(!x)return;
    x.fillStyle=female?"#fdf2f8":"#eff6ff";x.fillRect(0,0,800,1000);
    x.strokeStyle=female?"#ec4899":"#2563eb";x.lineWidth=14;x.strokeRect(24,24,752,952);
    x.fillStyle="#0f766e";x.textAlign="center";x.font="900 54px Cairo,sans-serif";
    x.fillText(female?"🌸 بِطَاقَةُ الطَّالِبَةِ 🌸":"🧢 بِطَاقَةُ الطَّالِبِ 🧢",400,120);
    x.fillStyle="#23403d";x.font="900 64px Cairo,sans-serif";x.fillText(name,400,640);
    if(circle){x.font="700 40px Cairo,sans-serif";x.fillText(circle,400,720);}
    x.font="700 38px Cairo,sans-serif";x.fillText("أَهْلًا وَسَهْلًا، نَوَّرْتَ حَلْقَتَنَا 🌟",400,820);
    const finish=()=>{const a=document.createElement("a");a.download=`بطاقة-${name}.png`;a.href=c.toDataURL("image/png");a.click();};
    if(photo){const img=new Image();img.onload=()=>{x.save();x.beginPath();x.arc(400,380,150,0,Math.PI*2);x.clip();x.drawImage(img,250,230,300,300);x.restore();finish();};img.src=photo;}
    else{x.font="120px serif";x.fillText(female?"👧":"👦",400,430);finish();}
  }
  if(i<qs.length)return <div className="note" style={{textAlign:"center"}}>
    <p>سؤال {i+1} من {qs.length} {"⭐".repeat(i)}</p>
    <div style={{fontSize:56}}>{["🪪","🎂","🌍","🍓","🎨","🌈","📖","🧸"][i]}</div>
    <h2 style={{fontSize:32,lineHeight:1.8}}>{qs[i]}</h2>
    <button className="btn" style={{border:0,cursor:"pointer",fontSize:22,fontFamily:"inherit"}} onClick={()=>setI(i+1)}>أَجَبْتُ ⭐ التَّالِي</button>
  </div>;
  return <div className="note" style={{textAlign:"center",background:female?"#fdf2f8":"#eff6ff"}}>
    <h2>{female?"🌸 بِطَاقَةُ الطَّالِبَةِ 🌸":"🧢 بِطَاقَةُ الطَّالِبِ 🧢"}</h2>
    {photo?<img src={photo} alt="" style={{width:180,height:180,objectFit:"cover",borderRadius:"50%",border:"6px solid #f59e0b"}}/>:<div style={{fontSize:90}}>{female?"👧":"👦"}</div>}
    <h2 style={{fontSize:36}}>{name}</h2>
    <p><input value={circle} onChange={e=>setCircle(e.target.value)} placeholder="اسم الحلقة" style={{fontSize:18,padding:10,borderRadius:12,border:"2px solid #14b8a6",textAlign:"center",fontFamily:"inherit"}}/></p>
    <p><label className="btn" style={{cursor:"pointer",fontFamily:"inherit"}}>📷 أضيفي الصورة<input type="file" accept="image/*" onChange={onPhoto} style={{display:"none"}}/></label></p>
    <canvas ref={canvasRef} width={800} height={1000} style={{display:"none"}}/>
    <p><button className="btn" style={{border:0,cursor:"pointer",fontSize:20,fontFamily:"inherit"}} onClick={download}>⬇ تحميل البطاقة</button>{" "}
    <button className="btn" style={{border:0,cursor:"pointer",fontSize:20,fontFamily:"inherit",background:"#d97706"}} onClick={()=>onFinish(qs.length)}>إنهاء وإرسال النتيجة 🏁</button></p>
  </div>;
}

export default function Page(){return <Suspense fallback={<main className="wrap" style={{textAlign:"center"}}>جارٍ التحميل… 🌸</main>}><PlayInner/></Suspense>;}
