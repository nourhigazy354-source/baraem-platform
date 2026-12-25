"use client";
import { useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { BALLOON_SURPRISES } from "@/lib/games/taaruf";
import { sound } from "@/lib/games/sound";
import type { AnswerEntry } from "@/lib/games/save-result";

const BALLOON_COLORS = ["#ec4899", "#3b82f6", "#f59e0b", "#14b8a6", "#a855f7", "#ef4444"];

// بالونات المفاجآت: فرقعة كل بالون تكشف مفاجأة ونجمة.
export default function Balloons({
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
  const [popped, setPopped] = useState<boolean[]>(() => BALLOON_SURPRISES.map(() => false));
  const [last, setLast] = useState<number | null>(null);
  const [entries, setEntries] = useState<AnswerEntry[]>([]);
  const count = popped.filter(Boolean).length;
  const allDone = count >= BALLOON_SURPRISES.length;

  function pop(i: number) {
    if (popped[i]) return;
    sound.balloonPop();
    const next = popped.slice();
    next[i] = true;
    setPopped(next);
    setLast(i);
    const s = BALLOON_SURPRISES[i];
    const nextEntries = [...entries, {
      q: `🎈 ${i + 1}`,
      given: `${s.emoji} ${female ? s.f : s.m}`,
      correct: "",
      type: "balloon",
      section: "balloons",
    }];
    setEntries(nextEntries);
    onProgress(next.filter(Boolean).length, nextEntries);
  }

  return (
    <div style={{ textAlign: "center" }}>
      <h2 dir="rtl" lang="ar" style={{ fontSize: 27, lineHeight: 1.7, margin: "4px 0" }}>
        {t(female ? "taaruf.popHintF" : "taaruf.popHintM")}
      </h2>
      <p style={{ fontSize: 18, fontWeight: 700 }}>
        {"⭐".repeat(count)} {t("taaruf.balloonsDone", { n: count, total: BALLOON_SURPRISES.length })}
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, maxWidth: 480, margin: "auto" }}>
        {BALLOON_SURPRISES.map((s, i) =>
          popped[i] ? (
            <div
              key={i}
              style={{
                minHeight: 118, borderRadius: 22, background: "#fff", border: "3px dashed #f59e0b",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 8,
              }}
            >
              <span style={{ fontSize: 46, lineHeight: 1.2 }}>{s.emoji}</span>
              <span dir="rtl" lang="ar" style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.5 }}>
                {female ? s.f : s.m}
              </span>
              {showEn && <span dir="ltr" lang="en" style={{ fontSize: 12.5, color: "#5f4f33" }}>{s.en}</span>}
            </div>
          ) : (
            <button
              key={i}
              aria-label={`🎈 ${i + 1}`}
              onClick={() => pop(i)}
              className="taaruf-balloon"
              style={{
                minHeight: 118, borderRadius: "50% 50% 50% 50% / 58% 58% 42% 42%", cursor: "pointer",
                border: "none", fontSize: 52, color: "#fff",
                background: `radial-gradient(circle at 32% 28%, #ffffff88, transparent 42%), ${BALLOON_COLORS[i % BALLOON_COLORS.length]}`,
                animationDelay: `${i * 0.28}s`,
              }}
            >
              🎈
            </button>
          )
        )}
      </div>
      <style>{`@keyframes taarufFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}.taaruf-balloon{animation:taarufFloat 2.4s ease-in-out infinite}`}</style>
      {last !== null && !allDone && (
        <p style={{ fontSize: 30, margin: "12px 0 0" }}>{BALLOON_SURPRISES[last].emoji} ⭐</p>
      )}
      <p>
        <button
          className="btn"
          style={{ border: 0, cursor: "pointer", fontSize: allDone ? 21 : 17, fontFamily: "inherit", background: allDone ? "#0f766e" : "#d97706" }}
          onClick={onNextGame}
        >
          {t("taaruf.nextGame")}
        </button>
      </p>
    </div>
  );
}
