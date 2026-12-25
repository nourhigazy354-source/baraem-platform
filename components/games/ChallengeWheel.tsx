"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { rotationForIndex } from "@/lib/games/wheel-math";
import { sound } from "@/lib/games/sound";
import type { AnswerEntry } from "@/lib/games/save-result";

// عجلة التحدي القرآنية: كل تحدٍّ يظهر مرة واحدة في الجولة حتى تنتهي
// التحديات كلها (بلا تكرار)، صوت دوران، قطاع منجز يبهت ويصبح ✅،
// واحتفال عند إكمال الكل (فانفار + قصاصات من GameShell عبر onFinish).
const ICONS = ["📖", "🌙", "⭐", "🕌", "🤲", "💚", "🌸", "☀️", "💧", "🌿", "🕊️", "👑"];

export default function ChallengeWheel({ items, onFinish }: { items: string[]; onFinish: (s: number, answers: AnswerEntry[]) => void }) {
  const { t } = useLang();
  const [rot, setRot] = useState(0);
  const [currentIdx, setCurrentIdx] = useState<number | null>(null);
  const [doneIdx, setDoneIdx] = useState<number[]>([]);
  const [spinning, setSpinning] = useState(false);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const colors = ["#fde68a", "#99f6e4", "#fbcfe8", "#bfdbfe", "#ddd6fe", "#fed7aa"];
  const seg = 360 / items.length;
  const bg = `conic-gradient(from 0deg, ${items
    .map((_, i) => `${doneIdx.includes(i) ? "#e7e5e4" : colors[i % colors.length]} ${i * seg}deg ${(i + 1) * seg}deg`)
    .join(",")})`;
  const toAnswers = (list: number[]): AnswerEntry[] =>
    list.map((i) => ({ q: items[i], given: "⭐", correct: "", type: "challenge" }));
  useEffect(() => () => { if (tickRef.current) clearInterval(tickRef.current); }, []);

  function spin() {
    if (spinning || currentIdx !== null) return;
    const remaining = items.map((_, i) => i).filter((i) => !doneIdx.includes(i));
    if (!remaining.length) return;
    setSpinning(true);
    const idx = remaining[Math.floor(Math.random() * remaining.length)];
    setRot((r) => rotationForIndex(r, idx, items.length, 4));
    tickRef.current = setInterval(() => sound.tick(), 180);
    setTimeout(() => {
      if (tickRef.current) clearInterval(tickRef.current);
      setCurrentIdx(idx);
      setSpinning(false);
      sound.pop();
    }, 2600);
  }

  function completeCurrent() {
    if (currentIdx === null) return;
    sound.success();
    const next = [...doneIdx, currentIdx];
    setDoneIdx(next);
    setCurrentIdx(null);
    if (next.length >= items.length) onFinish(next.length, toAnswers(next));
  }

  const doneCount = doneIdx.length;
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 34 }}>▼</div>
      <div
        style={{
          width: 300, height: 300, maxWidth: "85vw", aspectRatio: "1", margin: "auto", borderRadius: "50%",
          background: bg, border: "8px solid #0f766e", transform: `rotate(${rot}deg)`,
          transition: "transform 2.5s cubic-bezier(.15,.9,.25,1)", position: "relative",
        }}
      >
        {items.map((_, i) => (
          <span
            key={i}
            style={{
              position: "absolute", top: "50%", left: "50%", fontSize: 22,
              opacity: doneIdx.includes(i) ? 0.45 : 1,
              transform: `rotate(${i * seg + seg / 2}deg) translateY(-118px) translateX(-50%)`, transformOrigin: "0 0",
            }}
          >
            {doneIdx.includes(i) ? "✅" : ICONS[i % ICONS.length]}
          </span>
        ))}
      </div>
      <p style={{ fontSize: 20 }}>
        {t("play.yourStars")} {"⭐".repeat(doneCount)} ({doneCount}/{items.length})
      </p>
      {currentIdx === null && doneCount < items.length && (
        <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 22, fontFamily: "inherit" }} disabled={spinning} onClick={spin}>
          {spinning ? t("play.spinning") : t("play.spin")}
        </button>
      )}
      {currentIdx !== null && (
        <div className="note">
          <div style={{ fontSize: 40 }}>{ICONS[currentIdx % ICONS.length]}</div>
          <h2 dir="rtl" lang="ar" style={{ fontSize: 28, lineHeight: 1.8 }}>{items[currentIdx]}</h2>
          <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 20, fontFamily: "inherit" }} onClick={completeCurrent}>
            {t("play.challengeDone")}
          </button>{" "}
          <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 20, fontFamily: "inherit", background: "#d97706" }} onClick={() => onFinish(doneCount, toAnswers(doneIdx))}>
            {t("play.finishGame")}
          </button>
        </div>
      )}
      {currentIdx === null && doneCount > 0 && doneCount < items.length && (
        <p>
          <button className="btn" style={{ border: 0, cursor: "pointer", fontFamily: "inherit", background: "#d97706" }} onClick={() => onFinish(doneCount, toAnswers(doneIdx))}>
            {t("play.finishGame")}
          </button>
        </p>
      )}
    </div>
  );
}
