"use client";
import { useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { TAARUF_TOTAL } from "@/lib/games/taaruf";
import { sound } from "@/lib/games/sound";
import type { AnswerEntry } from "@/lib/games/save-result";
import TaarufWheel from "./TaarufWheel";
import ThisOrThat from "./ThisOrThat";
import Balloons from "./Balloons";
import StudentCard from "./StudentCard";

type Stage = 0 | 1 | 2 | 3;
const STAGE_KEYS = ["taaruf.stageWheel", "taaruf.stageThis", "taaruf.stageBalloons", "taaruf.stageCard"];

// لعبة التعارف الكاملة: عجلة 14 سؤالًا ← هذا أم هذا؟ ← بالونات مفاجآت ← البطاقة.
// النتيجة (النجوم من 28) تُحفظ تلقائيًا عند الوصول للبطاقة.
export default function TaarufGame({
  female,
  name,
  onSaveScore,
  onShowDone,
  onCelebrate,
}: {
  female: boolean;
  name: string;
  onSaveScore: (score: number, total: number, answers: AnswerEntry[]) => void;
  onShowDone: () => void;
  onCelebrate: () => void;
}) {
  const { t, lang } = useLang();
  const [stage, setStage] = useState<Stage>(0);
  const [showEn, setShowEn] = useState(true);
  const [wheelStars, setWheelStars] = useState(0);
  const [thisStars, setThisStars] = useState(0);
  const [balloonStars, setBalloonStars] = useState(0);
  const [wheelAnswers, setWheelAnswers] = useState<AnswerEntry[]>([]);
  const [thisAnswers, setThisAnswers] = useState<AnswerEntry[]>([]);
  const [balloonAnswers, setBalloonAnswers] = useState<AnswerEntry[]>([]);
  const savedRef = useRef(false);
  const stars = wheelStars + thisStars + balloonStars;

  function go(next: Stage) {
    sound.pop();
    if (next === 3 && !savedRef.current) {
      savedRef.current = true;
      onSaveScore(stars, TAARUF_TOTAL, [...wheelAnswers, ...thisAnswers, ...balloonAnswers]);
      onCelebrate();
      sound.fanfare();
    }
    setStage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", margin: "6px 0 14px" }}>
        {STAGE_KEYS.map((k, i) => (
          <span
            key={k}
            style={{
              padding: "5px 12px", borderRadius: 999, fontSize: 14.5, fontWeight: 800,
              background: i === stage ? "#0f766e" : i < stage ? "#bbf7d0" : "#fef3c7",
              color: i === stage ? "#fff" : "#1e3a37",
            }}
          >
            {t(k)}
          </span>
        ))}
        <span style={{ padding: "5px 12px", borderRadius: 999, fontSize: 14.5, fontWeight: 800, background: "#fff", border: "2px solid #f59e0b" }}>
          ⭐ {stars}/{TAARUF_TOTAL}
        </span>
      </div>

      {lang !== "en" && (
        <p style={{ textAlign: "center", margin: "0 0 10px" }}>
          <button
            onClick={() => setShowEn((v) => !v)}
            aria-pressed={showEn}
            style={{
              border: "2px solid #14b8a6", background: showEn ? "#ccfbf1" : "#fff", color: "#0f766e",
              borderRadius: 999, padding: "5px 14px", fontSize: 14.5, fontWeight: 800, cursor: "pointer", fontFamily: "inherit",
            }}
          >
            🌐 {showEn ? t("taaruf.hideEn") : t("taaruf.showEn")}
          </button>
        </p>
      )}

      {stage === 0 && (
        <TaarufWheel female={female} showEn={showEn} onAnswered={(n, a) => { setWheelStars(n); setWheelAnswers(a); }} onNextGame={() => go(1)} />
      )}
      {stage === 1 && (
        <ThisOrThat female={female} showEn={showEn} onProgress={(n, a) => { setThisStars(n); setThisAnswers(a); }} onNextGame={() => go(2)} />
      )}
      {stage === 2 && (
        <Balloons female={female} showEn={showEn} onProgress={(n, a) => { setBalloonStars(n); setBalloonAnswers(a); }} onNextGame={() => go(3)} />
      )}
      {stage === 3 && (
        <StudentCard female={female} name={name} stars={stars} totalStars={TAARUF_TOTAL} onFinish={onShowDone} />
      )}

      <details style={{ marginTop: 22, background: "#fff", border: "2px solid #ecd9ac", borderRadius: 16, padding: "10px 16px" }}>
        <summary style={{ cursor: "pointer", fontWeight: 900, color: "#0f766e" }}>{t("taaruf.guide")}</summary>
        <p style={{ color: "#5f4f33", lineHeight: 1.9 }}>{t("taaruf.guideBody")}</p>
      </details>
    </div>
  );
}
