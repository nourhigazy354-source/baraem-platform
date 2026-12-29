"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useLang } from "@/components/LanguageProvider";
import GameShell from "@/components/games/GameShell";
import AdabShurbGame from "@/components/games/adab-shurb/AdabShurbGame";
import { ADAB_TOTAL } from "@/lib/games/adab-shurb";
import FathaSukunGame from "@/components/games/fatha-sukun/FathaSukunGame";
import { FATHA_TOTAL } from "@/lib/games/fatha-sukun";
import LettersFiveGame from "@/components/games/letters-five/LettersFiveGame";
import { LETTERS_FIVE_TOTAL } from "@/lib/games/letters-five";
import WordsGardenGame from "@/components/games/words-garden/WordsGardenGame";
import { WORDS_TOTAL } from "@/lib/games/words-garden";
import MemoryStarsGame from "@/components/games/memory-stars/MemoryStarsGame";
import FetchRaceGame from "@/components/games/fetch-race/FetchRaceGame";
import { FETCH_TOTAL } from "@/lib/games/fetch-race";
import { MEMORY_TOTAL } from "@/lib/games/memory-stars";
import ChallengeWheel from "@/components/games/ChallengeWheel";
import TaarufGame from "@/components/games/taaruf/TaarufGame";
import TreasureMap from "@/components/games/juz-amma/TreasureMap";
import { JUZ_TOTAL } from "@/lib/games/juz-amma";
import { CHALLENGES, GAME_SLUGS } from "@/lib/games/data";
import { fetchTeacherChallenges } from "@/lib/games/challenge-config";
import { TAARUF_TOTAL } from "@/lib/games/taaruf";
import { flushPendingResults, saveResult, type AnswerEntry, type SaveOutcome } from "@/lib/games/save-result";
import { sound } from "@/lib/games/sound";

function PlayInner() {
  const { t } = useLang();
  const params = useParams();
  const slug = String(params.slug || "");
  const search = useSearchParams();
  const preset = (search.get("name") || "").trim();
  const teacher = (search.get("t") || "").trim().toLowerCase();
  const teacherName = (search.get("tn") || "").trim().slice(0,60);
  const [name, setName] = useState(preset || (slug === "fetch-race" ? "أبطال الحلقة" : ""));
  const [started, setStarted] = useState(slug === "fetch-race");
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(0);
  const [totalOverride, setTotalOverride] = useState<number | null>(null);
  const [saved, setSaved] = useState<SaveOutcome | null>(null);
  const [burst, setBurst] = useState(0);
  const [challenges, setChallenges] = useState<string[]>(CHALLENGES);
  const [challengesReady, setChallengesReady] = useState(slug !== "challenge-wheel");
  const savedRef = useRef(false);

  const isTaaruf = slug === "taaruf-girls" || slug === "taaruf-boys";
  const female = isTaaruf ? slug === "taaruf-girls" : slug === "letters-five" || slug === "words-garden" || slug === "memory-stars" ? true : undefined;
  const total = slug === "adab-shurb" ? ADAB_TOTAL : slug === "challenge-wheel" ? challenges.length : isTaaruf ? TAARUF_TOTAL : slug === "juz-amma" ? JUZ_TOTAL : slug === "fatha-sukun" ? FATHA_TOTAL : slug === "letters-five" ? LETTERS_FIVE_TOTAL : slug === "words-garden" ? WORDS_TOTAL : slug === "memory-stars" ? MEMORY_TOTAL : slug === "fetch-race" ? FETCH_TOTAL : 0;

  // أي نتائج منتظرة من زيارة سابقة تُعاد محاولتها الآن
  useEffect(() => {
    void flushPendingResults();
  }, []);

  // تحديات عجلة التحدي الخاصة بمعلمة الرابط (t=)، وإلا الافتراضية
  useEffect(() => {
    if (slug !== "challenge-wheel") return;
    let cancelled = false;
    fetchTeacherChallenges(teacher).then((items) => {
      if (cancelled) return;
      setChallenges(items);
      setChallengesReady(true);
    });
    return () => { cancelled = true; };
  }, [slug, teacher]);

  async function saveScore(finalScore: number, answers?: AnswerEntry[], totalOverride?: number) {
    // Never save a score above the game total (e.g. a replayed level).
    const cap = totalOverride ?? total;
    if (cap > 0) finalScore = Math.min(finalScore, cap);
    setScore(finalScore);
    if (savedRef.current) return;
    savedRef.current = true;
    setSaved(await saveResult(name.trim() || "بدون اسم", slug, finalScore, totalOverride ?? total, teacher, answers));
  }

  function finish(finalScore: number, answers?: AnswerEntry[], totalOverride?: number) {
    if (totalOverride !== undefined) setTotalOverride(totalOverride);
    void saveScore(finalScore, answers, totalOverride);
    setDone(true);
    setBurst((b) => b + 1);
    sound.fanfare();
  }

  async function retrySend() {
    setSaved(null);
    await flushPendingResults();
    // إن بقيت النتيجة منتظرة سيظهر زر الإعادة من جديد
    const { pendingCount } = await import("@/lib/games/save-result");
    setSaved(pendingCount() > 0 ? "queued" : "saved");
  }

  if (!(GAME_SLUGS as readonly string[]).includes(slug))
    return (
      <main className="wrap" style={{ textAlign: "center" }}>
        <h1>{t("play.notFound")}</h1>
      </main>
    );

  return (<>
    {teacherName&&<p className="sub" style={{textAlign:"center",fontSize:20,fontWeight:900,color:"#0f766e",margin:"14px 0 0"}}>{t("play.withTeacher",{name:teacherName})}</p>}
    <GameShell
      slug={slug}
      name={name}
      presetName={preset}
      female={female}
      started={started}
      done={done}
      score={score}
      total={totalOverride ?? total}
      saved={saved}
      burst={burst}
      onNameChange={setName}
      onStart={() => {
        sound.pop();
        setStarted(true);
      }}
      onRetrySend={retrySend}
    >
      {slug === "adab-shurb" && <AdabShurbGame onFinish={finish} />}
      {slug === "fatha-sukun" && <FathaSukunGame name={name} onFinish={finish} />}
      {slug === "letters-five" && <LettersFiveGame name={name} onFinish={finish} />}
      {slug === "words-garden" && <WordsGardenGame name={name} onFinish={finish} />}
      {slug === "memory-stars" && <MemoryStarsGame name={name} onFinish={finish} />}
      {slug === "fetch-race" && <FetchRaceGame onFinish={finish} />}
      {slug === "challenge-wheel" && (challengesReady ? <ChallengeWheel items={challenges} onFinish={finish} /> : <p className="sub" style={{ textAlign: "center" }}>{t("play.loading")}</p>)}
      {slug === "juz-amma" && (
        <TreasureMap
          name={name}
          onSaveScore={(s, _total, answers) => void saveScore(s, answers)}
          onShowDone={() => {
            setDone(true);
            setBurst((b) => b + 1);
          }}
          onCelebrate={() => setBurst((b) => b + 1)}
        />
      )}
      {isTaaruf && (
        <TaarufGame
          female={!!female}
          name={name}
          onSaveScore={(s, _total, answers) => void saveScore(s, answers)}
          onShowDone={() => {
            setDone(true);
            setBurst((b) => b + 1);
          }}
          onCelebrate={() => setBurst((b) => b + 1)}
        />
      )}
    </GameShell>
  </>);
}

function Loading() {
  const { t } = useLang();
  return (
    <main className="wrap" style={{ textAlign: "center" }}>
      {t("play.loading")}
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <PlayInner />
    </Suspense>
  );
}
