"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useLang } from "@/components/LanguageProvider";
import GameShell from "@/components/games/GameShell";
import Quiz from "@/components/games/Quiz";
import ChallengeWheel from "@/components/games/ChallengeWheel";
import TaarufGame from "@/components/games/taaruf/TaarufGame";
import { CHALLENGES, GAME_SLUGS, QUIZZES } from "@/lib/games/data";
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
  const [name, setName] = useState(preset);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(0);
  const [saved, setSaved] = useState<SaveOutcome | null>(null);
  const [burst, setBurst] = useState(0);
  const savedRef = useRef(false);

  const isTaaruf = slug === "taaruf-girls" || slug === "taaruf-boys";
  const female = isTaaruf ? slug === "taaruf-girls" : undefined;
  const quiz = QUIZZES[slug];
  const total = quiz ? quiz.qs.length : slug === "challenge-wheel" ? CHALLENGES.length : isTaaruf ? TAARUF_TOTAL : 0;

  // أي نتائج منتظرة من زيارة سابقة تُعاد محاولتها الآن
  useEffect(() => {
    void flushPendingResults();
  }, []);

  async function saveScore(finalScore: number, answers?: AnswerEntry[]) {
    setScore(finalScore);
    if (savedRef.current) return;
    savedRef.current = true;
    setSaved(await saveResult(name.trim() || "بدون اسم", slug, finalScore, total, teacher, answers));
  }

  function finish(finalScore: number, answers?: AnswerEntry[]) {
    void saveScore(finalScore, answers);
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

  return (
    <GameShell
      slug={slug}
      name={name}
      presetName={preset}
      female={female}
      started={started}
      done={done}
      score={score}
      total={total}
      saved={saved}
      burst={burst}
      onNameChange={setName}
      onStart={() => {
        sound.pop();
        setStarted(true);
      }}
      onRetrySend={retrySend}
    >
      {quiz && <Quiz qs={quiz.qs} onFinish={finish} />}
      {slug === "challenge-wheel" && <ChallengeWheel items={CHALLENGES} onFinish={finish} />}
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
  );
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
