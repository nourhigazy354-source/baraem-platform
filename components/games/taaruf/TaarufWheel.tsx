"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { TAARUF_QUESTIONS } from "@/lib/games/taaruf";
import { rotationForIndex } from "@/lib/games/wheel-math";
import { sound } from "@/lib/games/sound";
import type { AnswerEntry } from "@/lib/games/save-result";

const COLORS = ["#fde68a", "#99f6e4", "#fbcfe8", "#bfdbfe", "#ddd6fe", "#fed7aa", "#bbf7d0"];

function wedge(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const p = (a: number) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
}

// عجلة التعارف: 14 قطاعًا، صورة كل قطاع هي صورة سؤاله، وتقف تحت المؤشر العلوي.
export default function TaarufWheel({
  female,
  showEn,
  onAnswered,
  onNextGame,
}: {
  female: boolean;
  showEn: boolean;
  onAnswered: (count: number, answers: AnswerEntry[]) => void;
  onNextGame: () => void;
}) {
  const { t } = useLang();
  const qs = TAARUF_QUESTIONS;
  const seg = 360 / qs.length;
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [current, setCurrent] = useState<number | null>(null);
  const [answered, setAnswered] = useState<boolean[]>(() => qs.map(() => false));
  const [entries, setEntries] = useState<AnswerEntry[]>([]);
  const [answerText, setAnswerText] = useState("");
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const doneCount = answered.filter(Boolean).length;
  const allDone = doneCount >= qs.length;
  useEffect(() => () => { if (tickRef.current) clearInterval(tickRef.current); }, []);

  function spin() {
    if (spinning || allDone) return;
    const remaining = qs.map((_, i) => i).filter((i) => !answered[i] && i !== current);
    if (!remaining.length) return;
    const idx = remaining[Math.floor(Math.random() * remaining.length)];
    setSpinning(true);
    setCurrent(null);
    setRot((r) => rotationForIndex(r, idx, qs.length, 5));
    tickRef.current = setInterval(() => sound.tick(), 160);
    setTimeout(() => {
      if (tickRef.current) clearInterval(tickRef.current);
      setCurrent(idx);
      setSpinning(false);
      sound.pop();
    }, 3300);
  }

  function markAnswered() {
    if (current === null) return;
    sound.success();
    const next = answered.slice();
    next[current] = true;
    setAnswered(next);
    const entry: AnswerEntry = {
      q: `${qs[current].emoji} ${female ? qs[current].f : qs[current].m}`,
      given: answerText.trim(),
      correct: "",
      type: "taaruf-wheel",
      section: "wheel",
    };
    const nextEntries = [...entries, entry];
    setEntries(nextEntries);
    setAnswerText("");
    setCurrent(null);
    onAnswered(next.filter(Boolean).length, nextEntries);
  }

  const C = 170;
  const R = 162;
  return (
    <div style={{ textAlign: "center" }}>
      <p className="sub" style={{ margin: "4px 0" }}>{t(female ? "taaruf.spinHint" : "taaruf.spinHintM")}</p>
      <div aria-hidden="true" style={{ fontSize: 36, lineHeight: 1, color: "#b45309" }}>▼</div>
      <div
        data-wheel-rot={rot}
        style={{
          width: 340, height: 340, maxWidth: "88vw", aspectRatio: "1", margin: "auto",
          transform: `rotate(${rot}deg)`, transition: "transform 3.2s cubic-bezier(.12,.8,.18,1)",
        }}
      >
        <svg viewBox="0 0 340 340" width="100%" height="100%" role="img" aria-label={t("taaruf.stageWheel")}>
          {qs.map((q, i) => {
            const mid = i * seg + seg / 2;
            const ex = C + 116 * Math.sin((mid * Math.PI) / 180);
            const ey = C - 116 * Math.cos((mid * Math.PI) / 180);
            return (
              <g key={i} opacity={answered[i] ? 0.32 : 1}>
                <path d={wedge(C, C, R, i * seg, (i + 1) * seg)} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth={3} />
                <text
                  x={ex} y={ey} fontSize={30} textAnchor="middle" dominantBaseline="central"
                  transform={`rotate(${mid} ${ex} ${ey})`}
                  data-seg={i}
                >
                  {answered[i] ? "⭐" : q.emoji}
                </text>
              </g>
            );
          })}
          <circle cx={C} cy={C} r={34} fill="#0f766e" stroke="#fff" strokeWidth={4} />
          <text x={C} y={C} fontSize={30} textAnchor="middle" dominantBaseline="central">{female ? "🌸" : "🧢"}</text>
        </svg>
      </div>
      <p style={{ fontSize: 19, fontWeight: 700 }}>
        {"⭐".repeat(doneCount)} {t("taaruf.questionsDone", { n: doneCount, total: qs.length })}
      </p>
      {current !== null && !spinning && (
        <div className="note" style={{ background: female ? "#fdf2f8" : "#eff6ff" }}>
          <div style={{ fontSize: 58 }} data-question-emoji={qs[current].emoji}>{qs[current].emoji}</div>
          <h2 dir="rtl" lang="ar" style={{ fontSize: 32, lineHeight: 1.8, margin: "6px 0" }}>
            {female ? qs[current].f : qs[current].m}
          </h2>
          {showEn && <p dir="ltr" lang="en" style={{ color: "#5f4f33", fontSize: 17, margin: "2px 0 10px" }}>{qs[current].en}</p>}
          <p>
            <input
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder={t(female ? "taaruf.writeAnswerF" : "taaruf.writeAnswerM")}
              style={{ fontSize: 20, padding: 12, borderRadius: 14, border: "2px solid #14b8a6", textAlign: "center", fontFamily: "inherit", width: "92%", maxWidth: 440 }}
            />
          </p>
          <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 22, fontFamily: "inherit" }} onClick={markAnswered}>
            {t("taaruf.answeredStar")}
          </button>
        </div>
      )}
      {allDone && current === null && <p style={{ fontSize: 22, fontWeight: 900 }}>{t("taaruf.allAnswered")}</p>}
      <p style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
        {!allDone && current === null && (
          <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 22, fontFamily: "inherit" }} disabled={spinning} onClick={spin}>
            {spinning ? t("play.spinning") : t("play.spin")}
          </button>
        )}
        <button
          className="btn"
          style={{ border: 0, cursor: "pointer", fontSize: 19, fontFamily: "inherit", background: "#d97706" }}
          disabled={spinning}
          onClick={onNextGame}
        >
          {t("taaruf.nextGame")}
        </button>
      </p>
    </div>
  );
}
