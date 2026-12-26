"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { PAIRS, SEQUENCES, SEQ_CHOICES, ODD, PATTERNS, MEMORY_TOTAL } from "@/lib/games/memory-stars";
import type { AnswerEntry } from "@/lib/games/save-result";
import { sound } from "@/lib/games/sound";
import CertCard from "@/components/games/CertCard";

const PRAISE = ["أَحْسَنْتِ! ⭐", "بَطَلَة! 🌸", "رَائِع! 🎉", "ذَاكِرَةٌ قَوِيَّة! 👑"];
const LEVELS = [
  { id: "pairs", emoji: "🃏", key: "memory.level.pairs", instr: 2 },
  { id: "sequence", emoji: "👀", key: "memory.level.sequence", instr: 3 },
  { id: "odd", emoji: "🔍", key: "memory.level.odd", instr: 4 },
  { id: "pattern", emoji: "🧩", key: "memory.level.pattern", instr: 5 },
] as const;

// صوت حقيقي ملفات: a01 ترحيب، a02-a05 تعليمات الأنشطة، a06 أحسنت، a07 حاولي مجددًا، a08 الشهادة
let currentAudio: HTMLAudioElement | null = null;
function stopAudio() {
  try { if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; } } catch { /* ignore */ }
  currentAudio = null;
}
function playClip(n: number) {
  try {
    stopAudio();
    const a = new Audio(`/audio/memory-stars/a${String(n).padStart(2, "0")}.mp3`);
    currentAudio = a;
    a.play().catch(() => { /* مقاطعة تشغيل سابق */ });
  } catch { /* ignore */ }
}
// خلط ثابت لبطاقات الذاكرة
function deck(): string[] {
  const arr = [...PAIRS, ...PAIRS];
  const order = [0, 7, 3, 10, 5, 1, 9, 4, 11, 2, 8, 6];
  return order.map((i) => arr[i]);
}

export default function MemoryStarsGame({
  name, onFinish,
}: {
  name: string;
  onFinish: (score: number, answers: AnswerEntry[]) => void;
}) {
  const { t } = useLang();
  const [screen, setScreen] = useState<"map" | "level" | "cert">("map");
  const [level, setLevel] = useState(0);
  const [idx, setIdx] = useState(0);
  const [doneLevels, setDoneLevels] = useState<boolean[]>(() => LEVELS.map(() => false));
  const [stars, setStars] = useState(0);
  const [answers, setAnswers] = useState<AnswerEntry[]>([]);
  const [praise, setPraise] = useState("");
  const [wrong, setWrong] = useState(-1);
  const [locked, setLocked] = useState(false);
  // بطاقات الذاكرة
  const cards = useMemo(deck, []);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  // التسلسل
  const [showing, setShowing] = useState(false);
  const [seqPicked, setSeqPicked] = useState<string[]>([]);
  const finishedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lvl = LEVELS[level];
  const sequence = SEQUENCES[Math.min(idx, SEQUENCES.length - 1)];
  const odd = ODD[Math.min(idx, ODD.length - 1)];
  const pattern = PATTERNS[Math.min(idx, PATTERNS.length - 1)];

  useEffect(() => () => {
    stopAudio();
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);
  useEffect(() => { playClip(1); }, []);
  useEffect(() => { if (screen === "cert") playClip(8); }, [screen]);

  function record(qText: string, given: string, correct: string) {
    setStars((s) => s + 1);
    setAnswers((a) => [...a, { q: qText, given, correct, type: "memory", section: lvl.id }]);
    setPraise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
  }

  function completeLevel() {
    stopAudio();
    const next = doneLevels.map((d, i) => (i === level ? true : d));
    setDoneLevels(next);
    sound.fanfare();
    setScreen(next.every(Boolean) ? "cert" : "map");
  }

  function showSequence(round: number) {
    setShowing(true);
    setSeqPicked([]);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setShowing(false), 2600 + SEQUENCES[round].length * 500);
  }

  function advance(totalRounds: number) {
    setWrong(-1);
    setLocked(false);
    if (idx + 1 < totalRounds) {
      setIdx(idx + 1);
      if (lvl.id === "sequence") showSequence(idx + 1);
    } else setTimeout(completeLevel, 900);
  }

  function startLevel(l: number) {
    stopAudio();
    setLevel(l);
    setIdx(0);
    setPraise("");
    setWrong(-1);
    setLocked(false);
    setFlipped([]);
    setMatched([]);
    setSeqPicked([]);
    setScreen("level");
    sound.pop();
    playClip(LEVELS[l].instr);
    if (LEVELS[l].id === "sequence") showSequence(0);
  }

  // ١) بطاقات الذاكرة
  function flip(i: number) {
    if (locked || flipped.includes(i) || matched.includes(i)) return;
    sound.pop();
    const next = [...flipped, i];
    setFlipped(next);
    if (next.length === 2) {
      const [a, b] = next;
      if (cards[a] === cards[b]) {
        const m = [...matched, a, b];
        setMatched(m);
        setFlipped([]);
        sound.success();
        playClip(6);
        record(`${t("memory.level.pairs")}: ${cards[a]}`, cards[a], cards[a]);
        if (m.length === cards.length) setTimeout(completeLevel, 1600);
      } else {
        setLocked(true);
        sound.tryAgain();
        setTimeout(() => { setFlipped([]); setLocked(false); }, 1100);
      }
    }
  }

  // ٢) تذكّري التسلسل
  function pickSeq(e: string) {
    if (showing || locked) return;
    const expected = sequence[seqPicked.length];
    if (e === expected) {
      sound.pop();
      const next = [...seqPicked, e];
      setSeqPicked(next);
      if (next.length === sequence.length) {
        setLocked(true);
        sound.success();
        playClip(6);
        record(`${t("memory.level.sequence")} ${idx + 1}`, sequence.join(" "), sequence.join(" "));
        setTimeout(() => advance(SEQUENCES.length), 1800);
      }
    } else {
      sound.tryAgain();
      playClip(7);
      setSeqPicked([]);
      showSequence(idx);
    }
  }

  // ٣) ما المختلف / ٤) أكملي النمط
  function pickChoice(i: number, answer: number, qText: string, choices: string[], totalRounds: number) {
    if (locked) return;
    if (i === answer) {
      setLocked(true);
      sound.success();
      playClip(6);
      record(qText, choices[i], choices[answer]);
      setTimeout(() => advance(totalRounds), 1800);
    } else {
      setWrong(i);
      sound.tryAgain();
      playClip(7);
      setTimeout(() => setWrong(-1), 1000);
    }
  }

  const bigCard = (bg: string): React.CSSProperties => ({
    width: 92, height: 92, fontSize: 52, borderRadius: 22, cursor: "pointer",
    border: "4px solid #fff", background: bg, boxShadow: "0 6px 0 rgba(0,0,0,.15)",
    fontFamily: "inherit",
  });
  const choiceBtn = (i: number): React.CSSProperties => ({
    fontSize: 44, fontWeight: 900, padding: "16px 24px", borderRadius: 24, cursor: "pointer",
    border: "4px solid #c4b5fd", background: wrong === i ? "#fee2e2" : "#fff", color: "#4c1d95",
    transform: wrong === i ? "scale(.94) rotate(-2deg)" : undefined, transition: "transform .15s",
    fontFamily: "inherit", minWidth: 120,
  });
  const listenBtn: React.CSSProperties = {
    fontSize: 24, fontWeight: 900, padding: "12px 26px", borderRadius: 999, border: "none",
    background: "#7c3aed", color: "#fff", cursor: "pointer", margin: "8px 0 18px", fontFamily: "inherit",
  };

  return (
    <div dir="rtl" style={{ textAlign: "center" }}>
      <p style={{ fontSize: 26, fontWeight: 900, margin: "6px 0" }}>
        {"⭐".repeat(Math.min(stars, 10))} {stars} / {MEMORY_TOTAL}
      </p>
      {praise && screen === "level" && <p style={{ fontSize: 28, fontWeight: 900, color: "#0f766e" }}>{praise}</p>}

      {screen === "map" && (
        <>
          <h2 style={{ fontSize: 30 }}>{t("memory.mapTitle")}</h2>
          <div style={{ fontSize: 44, margin: "8px 0" }}>🦋🌸⭐🐰</div>
          <div style={{ display: "grid", gap: 14, maxWidth: 460, margin: "0 auto" }}>
            {LEVELS.map((l, i) => (
              <button
                key={l.id}
                onClick={() => startLevel(i)}
                disabled={doneLevels[i]}
                style={{
                  fontSize: 26, fontWeight: 900, padding: "18px 14px", borderRadius: 24, cursor: doneLevels[i] ? "default" : "pointer",
                  border: "3px solid #c4b5fd", background: doneLevels[i] ? "#f5f3ff" : "#fff", color: "#4c1d95",
                  opacity: doneLevels[i] ? 0.75 : 1, fontFamily: "inherit",
                }}
              >
                {l.emoji} {t(l.key)} {doneLevels[i] ? "✅⭐" : ""}
              </button>
            ))}
          </div>
        </>
      )}

      {screen === "level" && lvl.id === "pairs" && (
        <>
          <h2 style={{ fontSize: 30, color: "#4c1d95" }}>{t("memory.pairsHint")}</h2>
          <button onClick={() => playClip(2)} style={listenBtn}>🔊 {t("memory.listen")}</button>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 92px)", gap: 12, justifyContent: "center" }}>
            {cards.map((e, i) => {
              const open = flipped.includes(i) || matched.includes(i);
              return (
                <button key={i} onClick={() => flip(i)} style={bigCard(open ? "#ede9fe" : "#8b5cf6")} aria-label={open ? e : "بطاقة"}>
                  {open ? e : "⭐"}
                </button>
              );
            })}
          </div>
          <p style={{ fontSize: 24, fontWeight: 900 }}>{matched.length / 2} / {PAIRS.length} ⭐</p>
        </>
      )}

      {screen === "level" && lvl.id === "sequence" && (
        <>
          <h2 style={{ fontSize: 30, color: "#4c1d95" }}>
            {showing ? t("memory.seqWatch") : t("memory.seqRepeat")}
          </h2>
          <button onClick={() => { playClip(3); showSequence(idx); }} style={listenBtn}>🔊 {t("memory.listen")}</button>
          <div style={{ minHeight: 92, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", margin: "6px auto 20px" }}>
            {(showing ? sequence : seqPicked).map((e, i) => (
              <span key={i} style={{ ...bigCard("#ede9fe"), display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "default" }}>{e}</span>
            ))}
            {!showing && seqPicked.length === 0 && <span style={{ fontSize: 40 }}>🤔</span>}
          </div>
          {!showing && (
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              {SEQ_CHOICES.map((e) => (
                <button key={e} onClick={() => pickSeq(e)} style={bigCard("#fff")} aria-label={e}>{e}</button>
              ))}
            </div>
          )}
        </>
      )}

      {screen === "level" && lvl.id === "odd" && (
        <>
          <h2 style={{ fontSize: 30, color: "#4c1d95" }}>{t("memory.oddHint")}</h2>
          <button onClick={() => playClip(4)} style={listenBtn}>🔊 {t("memory.listen")}</button>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            {odd.items.map((e, i) => (
              <button
                key={i}
                onClick={() => pickChoice(i, odd.answer, `${t("memory.level.odd")}: ${odd.items.join(" ")}`, odd.items, ODD.length)}
                style={choiceBtn(i)}
                aria-label={e}
              >
                {e}
              </button>
            ))}
          </div>
        </>
      )}

      {screen === "level" && lvl.id === "pattern" && (
        <>
          <h2 style={{ fontSize: 30, color: "#4c1d95" }}>{t("memory.patternHint")}</h2>
          <button onClick={() => playClip(5)} style={listenBtn}>🔊 {t("memory.listen")}</button>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", margin: "6px auto 22px" }} dir="ltr">
            {pattern.seq.map((e, i) => (
              <span key={i} style={{ fontSize: e.length > 2 ? 30 : 52, background: "#f5f3ff", border: "3px solid #c4b5fd", borderRadius: 20, padding: "12px 16px", minWidth: 72 }}>
                {e}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            {pattern.choices.map((e, i) => (
              <button
                key={i}
                onClick={() => pickChoice(i, pattern.answer, `${t("memory.level.pattern")}: ${pattern.seq.join(" ")}`, pattern.choices, PATTERNS.length)}
                style={{ ...choiceBtn(i), fontSize: e.length > 2 ? 30 : 44 }}
                aria-label={e}
              >
                {e}
              </button>
            ))}
          </div>
        </>
      )}

      {screen === "cert" && (
        <CertCard
          name={name}
          title={t("memory.certTitle")}
          to={t("memory.certTo")}
          body={t("memory.certBody")}
          emojiLine="🦋🌸⭐🐰"
          stars={stars}
          total={MEMORY_TOTAL}
          fileSlug="memory-stars"
          downloadLabel={t("memory.downloadCert")}
          finishLabel={t("play.finishSend")}
          onFinish={() => {
            if (finishedRef.current) return;
            finishedRef.current = true;
            onFinish(stars, answers);
          }}
        />
      )}
    </div>
  );
}
