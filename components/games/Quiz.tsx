"use client";
import { useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import type { Q } from "@/lib/games/data";
import { sound } from "@/lib/games/sound";
import type { AnswerEntry } from "@/lib/games/save-result";

// اختبار اختيار من متعدد (آداب الشرب / جزء عمّ) — نفس السلوك السابق مع صوت.
export default function Quiz({ qs, onFinish }: { qs: Q[]; onFinish: (s: number, answers: AnswerEntry[]) => void }) {
  const { t } = useLang();
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnswerEntry[]>([]);
  const q = qs[i];
  function pick(c: number) {
    if (picked !== null) return;
    setPicked(c);
    const ns = score + (c === q.answer ? 1 : 0);
    setScore(ns);
    const nextAnswers = [...answers, { q: q.q, given: q.choices[c], correct: q.choices[q.answer], type: "mcq" }];
    setAnswers(nextAnswers);
    if (c === q.answer) sound.success();
    else sound.tryAgain();
    setTimeout(() => {
      setPicked(null);
      if (i + 1 >= qs.length) onFinish(ns, nextAnswers);
      else setI(i + 1);
    }, 1100);
  }
  return (
    <div className="note" style={{ textAlign: "center" }}>
      <p>
        {t("play.questionOf", { i: i + 1, total: qs.length })} &nbsp; {"⭐".repeat(score)}
      </p>
      <h2 dir="rtl" lang="ar" style={{ fontSize: 30, lineHeight: 1.8 }}>{q.q}</h2>
      <div style={{ display: "grid", gap: 12 }}>
        {q.choices.map((c, idx) => (
          <button
            key={idx}
            onClick={() => pick(idx)}
            style={{
              fontSize: 22, padding: 16, borderRadius: 16, cursor: "pointer", fontFamily: "inherit", fontWeight: 700,
              border: "2px solid #14b8a6",
              background: picked === null ? "#fff" : idx === q.answer ? "#bbf7d0" : idx === picked ? "#fecaca" : "#fff",
            }}
          >
            <span dir="rtl" lang="ar">{c}</span>
            {picked !== null && idx === q.answer ? " ✅" : ""}
            {picked === idx && idx !== q.answer ? " ❌" : ""}
          </button>
        ))}
      </div>
      {picked !== null && <p style={{ fontSize: 22, fontWeight: 900 }}>{picked === q.answer ? t("play.wellDone") : t("play.tryNext")}</p>}
    </div>
  );
}
