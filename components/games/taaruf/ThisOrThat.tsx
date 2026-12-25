"use client";
import { useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { THIS_OR_THAT } from "@/lib/games/taaruf";
import { sound } from "@/lib/games/sound";
import type { AnswerEntry } from "@/lib/games/save-result";

// لعبة «هذا أم هذا؟»: اختيار بين صورتين، نجمة لكل اختيار.
export default function ThisOrThat({
  female,
  showEn,
  onProgress,
  onNextGame,
}: {
  female: boolean;
  showEn: boolean;
  onProgress: (count: number, answers: AnswerEntry[]) => void;
  onNextGame: () => void;
}) {
  const { t } = useLang();
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [entries, setEntries] = useState<AnswerEntry[]>([]);
  const pair = THIS_OR_THAT[Math.min(i, THIS_OR_THAT.length - 1)];
  const finished = i >= THIS_OR_THAT.length;

  function choose(label: string) {
    if (chosen) return;
    sound.success();
    setChosen(label);
    const opt = [pair.a, pair.b].find((o) => o.ar === label);
    const nextEntries = [...entries, {
      q: `${pair.a.emoji} ${pair.a.ar} / ${pair.b.emoji} ${pair.b.ar}`,
      given: opt ? `${opt.emoji} ${opt.ar}` : label,
      correct: "",
      type: "this-or-that",
      section: "this",
    }];
    setEntries(nextEntries);
    onProgress(i + 1, nextEntries);
    setTimeout(() => {
      setChosen(null);
      setI(i + 1);
    }, 1200);
  }

  if (finished)
    return (
      <div style={{ textAlign: "center" }}>
        <p style={{ fontSize: 24, fontWeight: 900 }}>🎉 {"⭐".repeat(THIS_OR_THAT.length)}</p>
        <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 21, fontFamily: "inherit" }} onClick={onNextGame}>
          {t("taaruf.nextGame")}
        </button>
      </div>
    );

  return (
    <div style={{ textAlign: "center" }}>
      <p style={{ fontSize: 18, fontWeight: 700 }}>
        {t("play.questionN", { i: i + 1, total: THIS_OR_THAT.length })} {"⭐".repeat(i)}
      </p>
      <h2 dir="rtl" lang="ar" style={{ fontSize: 30, margin: "4px 0 14px" }}>
        {t(female ? "taaruf.whichF" : "taaruf.whichM")}
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, maxWidth: 520, margin: "auto" }}>
        {[pair.a, pair.b].map((opt) => (
          <button
            key={opt.ar}
            onClick={() => choose(opt.ar)}
            style={{
              padding: "22px 8px", borderRadius: 22, cursor: "pointer", fontFamily: "inherit",
              border: `3px solid ${chosen === opt.ar ? "#f59e0b" : "#14b8a6"}`,
              background: chosen === opt.ar ? "#fef3c7" : "#fff",
              transform: chosen === opt.ar ? "scale(1.05)" : "none",
              transition: "transform .18s ease, background .18s ease",
            }}
          >
            <span style={{ fontSize: 64, display: "block", lineHeight: 1.25 }}>{opt.emoji}</span>
            <span dir="rtl" lang="ar" style={{ fontSize: 24, fontWeight: 900 }}>{opt.ar}</span>
            {showEn && <span dir="ltr" lang="en" style={{ display: "block", color: "#5f4f33", fontSize: 15 }}>{opt.en}</span>}
          </button>
        ))}
      </div>
      {chosen && (
        <p dir="rtl" lang="ar" style={{ fontSize: 23, fontWeight: 900, marginTop: 14 }}>
          {t(female ? "taaruf.youChose" : "taaruf.youChoseM", { x: chosen })}
        </p>
      )}
      <p>
        <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 17, fontFamily: "inherit", background: "#d97706" }} onClick={onNextGame}>
          {t("taaruf.nextGame")}
        </button>
      </p>
    </div>
  );
}
