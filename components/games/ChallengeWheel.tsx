"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { rotationForIndex } from "@/lib/games/wheel-math";
import { sound } from "@/lib/games/sound";
import type { AnswerEntry } from "@/lib/games/save-result";

// عجلة التحدي القرآنية — نفس السلوك السابق مع صوت دوران ونجاح.
export default function ChallengeWheel({ items, onFinish }: { items: string[]; onFinish: (s: number, answers: AnswerEntry[]) => void }) {
  const { t } = useLang();
  const [rot, setRot] = useState(0);
  const [current, setCurrent] = useState<string | null>(null);
  const [doneCount, setDoneCount] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [doneList, setDoneList] = useState<string[]>([]);
  const toAnswers = (list: string[]): AnswerEntry[] => list.map((x) => ({ q: x, given: "⭐", correct: "", type: "challenge" }));
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const colors = ["#fde68a", "#99f6e4", "#fbcfe8", "#bfdbfe", "#ddd6fe", "#fed7aa"];
  const seg = 360 / items.length;
  const bg = `conic-gradient(from 0deg, ${items.map((_, i) => `${colors[i % colors.length]} ${i * seg}deg ${(i + 1) * seg}deg`).join(",")})`;
  useEffect(() => () => { if (tickRef.current) clearInterval(tickRef.current); }, []);
  function spin() {
    if (spinning) return;
    setSpinning(true);
    setCurrent(null);
    const idx = Math.floor(Math.random() * items.length);
    setRot((r) => rotationForIndex(r, idx, items.length, 4));
    tickRef.current = setInterval(() => sound.tick(), 180);
    setTimeout(() => {
      if (tickRef.current) clearInterval(tickRef.current);
      setCurrent(items[idx]);
      setSpinning(false);
      sound.pop();
    }, 2600);
  }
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
              transform: `rotate(${i * seg + seg / 2}deg) translateY(-118px) translateX(-50%)`, transformOrigin: "0 0",
            }}
          >
            ⭐
          </span>
        ))}
      </div>
      <p style={{ fontSize: 20 }}>
        {t("play.yourStars")} {"⭐".repeat(doneCount)} ({doneCount}/{items.length})
      </p>
      {!current && (
        <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 22, fontFamily: "inherit" }} disabled={spinning} onClick={spin}>
          {spinning ? t("play.spinning") : t("play.spin")}
        </button>
      )}
      {current && (
        <div className="note">
          <h2 dir="rtl" lang="ar" style={{ fontSize: 28, lineHeight: 1.8 }}>{current}</h2>
          <button
            className="btn"
            style={{ border: 0, cursor: "pointer", fontSize: 20, fontFamily: "inherit" }}
            onClick={() => {
              sound.success();
              const n = doneCount + 1;
              const nextDone = [...doneList, current];
              setDoneList(nextDone);
              setDoneCount(n);
              setCurrent(null);
              if (n >= items.length) onFinish(n, toAnswers(nextDone));
            }}
          >
            {t("play.challengeDone")}
          </button>{" "}
          <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 20, fontFamily: "inherit", background: "#d97706" }} onClick={() => onFinish(doneCount, toAnswers(doneList))}>
            {t("play.finishGame")}
          </button>
        </div>
      )}
      {!current && doneCount > 0 && (
        <p>
          <button className="btn" style={{ border: 0, cursor: "pointer", fontFamily: "inherit", background: "#d97706" }} onClick={() => onFinish(doneCount, toAnswers(doneList))}>
            {t("play.finishGame")}
          </button>
        </p>
      )}
    </div>
  );
}
