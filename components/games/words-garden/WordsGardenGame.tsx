"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { MEANING, KNOWLEDGE, PLURAL, SENTENCES, WORDS_TOTAL, type WordQ } from "@/lib/games/words-garden";
import type { AnswerEntry } from "@/lib/games/save-result";
import { sound } from "@/lib/games/sound";
import CertCard from "@/components/games/CertCard";

const PRAISE = ["أَحْسَنْتِ! ⭐", "بَطَلَة! 🌸", "رَائِع! 🎉", "مُمْتَاز! 👑"];
const LEVELS = [
  { id: "meaning", emoji: "🌷", key: "words.level.meaning", instr: 2, data: MEANING },
  { id: "knowledge", emoji: "🏆", key: "words.level.knowledge", instr: 3, data: KNOWLEDGE },
  { id: "plural", emoji: "🌺", key: "words.level.plural", instr: 4, data: PLURAL },
  { id: "sentence", emoji: "🌼", key: "words.level.sentence", instr: 5, data: null },
] as const;

// صوت حقيقي ملفات: a01 ترحيب، a02-a05 تعليمات، a06-a20 أسئلة الأنشطة الثلاثة،
// a21 أحسنت، a22 حاولي مجددًا، a23 الشهادة — لا نطق جهاز
let currentAudio: HTMLAudioElement | null = null;
function stopAudio() {
  try { if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; } } catch { /* ignore */ }
  currentAudio = null;
}
function playClip(n: number) {
  try {
    stopAudio();
    const a = new Audio(`/audio/words-garden/a${String(n).padStart(2, "0")}.mp3`);
    currentAudio = a;
    a.play().catch(() => { /* مقاطعة تشغيل سابق */ });
  } catch { /* ignore */ }
}
function questionClip(level: number, idx: number) {
  return 6 + level * 5 + idx; // meaning 6-10, knowledge 11-15, plural 16-20
}
// خلط ثابت للكلمات: لا تبقى الجملة مرتبة كما هي
function shuffledWords(words: string[], round: number): string[] {
  const arr = [...words];
  const rot = (round % (arr.length - 1)) + 1;
  const rotated = [...arr.slice(rot), ...arr.slice(0, rot)];
  return rotated.reverse();
}

export default function WordsGardenGame({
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
  const [picked, setPicked] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const finishedRef = useRef(false);

  const lvl = LEVELS[level];
  const q: WordQ | null = lvl.data ? lvl.data[Math.min(idx, lvl.data.length - 1)] : null;
  const sentence = SENTENCES[Math.min(idx, SENTENCES.length - 1)];
  const wordBank = useMemo(() => shuffledWords(sentence.words, idx), [sentence, idx]);

  useEffect(() => () => stopAudio(), []);
  useEffect(() => { playClip(1); }, []);
  useEffect(() => { if (screen === "cert") playClip(23); }, [screen]);

  function record(qText: string, given: string, correct: string) {
    setStars((s) => s + 1);
    setAnswers((a) => [...a, { q: qText, given, correct, type: "words", section: lvl.id }]);
    setPraise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
  }

  function completeLevel() {
    stopAudio();
    const next = doneLevels.map((d, i) => (i === level ? true : d));
    setDoneLevels(next);
    sound.fanfare();
    setScreen(next.every(Boolean) ? "cert" : "map");
  }

  function advance() {
    setWrong(-1);
    setPicked([]);
    setLocked(false);
    if (idx + 1 < 5) {
      setIdx(idx + 1);
      if (lvl.data) setTimeout(() => playClip(questionClip(level, idx + 1)), 350);
    } else setTimeout(completeLevel, 900);
  }

  function startLevel(l: number) {
    stopAudio();
    setLevel(l);
    setIdx(0);
    setPraise("");
    setWrong(-1);
    setPicked([]);
    setLocked(false);
    setScreen("level");
    sound.pop();
    playClip(LEVELS[l].instr);
    if (LEVELS[l].data) setTimeout(() => playClip(questionClip(l, 0)), 4200);
  }

  function pick(i: number) {
    if (!q || locked) return;
    if (i === q.answer) {
      setLocked(true);
      sound.success();
      playClip(21);
      record(q.q, q.choices[i], q.choices[q.answer]);
      setTimeout(advance, 2000);
    } else {
      setWrong(i);
      sound.tryAgain();
      playClip(22);
      setTimeout(() => setWrong(-1), 1000);
    }
  }

  function pickWord(w: string) {
    if (locked || picked.includes(w)) return;
    const expected = sentence.words[picked.length];
    if (w === expected) {
      sound.pop();
      const next = [...picked, w];
      setPicked(next);
      if (next.length === sentence.words.length) {
        setLocked(true);
        sound.success();
        playClip(21);
        record(`${t("words.level.sentence")}: ${sentence.emoji}`, sentence.words.join(" "), sentence.words.join(" "));
        setTimeout(advance, 2200);
      }
    } else {
      sound.tryAgain();
      playClip(22);
    }
  }

  const choiceBtn = (i: number): React.CSSProperties => ({
    fontSize: 28, fontWeight: 900, padding: "18px 26px", borderRadius: 24, cursor: "pointer",
    border: "4px solid #f9a8d4", background: wrong === i ? "#fee2e2" : "#fff", color: "#831843",
    transform: wrong === i ? "scale(.94) rotate(-2deg)" : undefined, transition: "transform .15s",
    fontFamily: "inherit", minWidth: 170,
  });

  return (
    <div dir="rtl" style={{ textAlign: "center" }}>
      <p style={{ fontSize: 26, fontWeight: 900, margin: "6px 0" }}>
        {"⭐".repeat(Math.min(stars, 10))} {stars} / {WORDS_TOTAL}
      </p>
      {praise && screen === "level" && <p style={{ fontSize: 28, fontWeight: 900, color: "#0f766e" }}>{praise}</p>}

      {screen === "map" && (
        <>
          <h2 style={{ fontSize: 30 }}>{t("words.mapTitle")}</h2>
          <div style={{ fontSize: 44, margin: "8px 0" }}>🌷🌻🌺🌼</div>
          <div style={{ display: "grid", gap: 14, maxWidth: 460, margin: "0 auto" }}>
            {LEVELS.map((l, i) => (
              <button
                key={l.id}
                onClick={() => startLevel(i)}
                disabled={doneLevels[i]}
                style={{
                  fontSize: 26, fontWeight: 900, padding: "18px 14px", borderRadius: 24, cursor: doneLevels[i] ? "default" : "pointer",
                  border: "3px solid #f9a8d4", background: doneLevels[i] ? "#fdf2f8" : "#fff", color: "#831843",
                  opacity: doneLevels[i] ? 0.75 : 1, fontFamily: "inherit",
                }}
              >
                {l.emoji} {t(l.key)} {doneLevels[i] ? "✅⭐" : ""}
              </button>
            ))}
          </div>
        </>
      )}

      {screen === "level" && q && (
        <>
          <div style={{ fontSize: 84, lineHeight: 1.2 }}>{q.emoji}</div>
          <h2 style={{ fontSize: 34, color: "#831843" }}>{q.q}</h2>
          <button
            onClick={() => playClip(questionClip(level, idx))}
            style={{ fontSize: 24, fontWeight: 900, padding: "12px 26px", borderRadius: 999, border: "none", background: "#db2777", color: "#fff", cursor: "pointer", margin: "8px 0 20px", fontFamily: "inherit" }}
          >
            🔊 {t("words.listenQ")}
          </button>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            {q.choices.map((c, i) => (
              <button key={c} onClick={() => pick(i)} style={choiceBtn(i)}>{c}</button>
            ))}
          </div>
        </>
      )}

      {screen === "level" && !q && (
        <>
          <div style={{ fontSize: 84, lineHeight: 1.2 }}>{sentence.emoji}</div>
          <h2 style={{ fontSize: 30, color: "#831843" }}>{t("words.sentenceHint")}</h2>
          <button
            onClick={() => playClip(5)}
            style={{ fontSize: 24, fontWeight: 900, padding: "12px 26px", borderRadius: 999, border: "none", background: "#db2777", color: "#fff", cursor: "pointer", margin: "8px 0 16px", fontFamily: "inherit" }}
          >
            🔊 {t("words.listenQ")}
          </button>
          <div style={{ minHeight: 76, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", margin: "10px auto 20px", maxWidth: 560, background: "#fdf2f8", border: "3px dashed #f9a8d4", borderRadius: 24, padding: 14 }}>
            {picked.length === 0 && <span style={{ fontSize: 24, color: "#9d174d" }}>…</span>}
            {picked.map((w) => (
              <span key={w} style={{ fontSize: 30, fontWeight: 900, background: "#fff", border: "3px solid #86efac", borderRadius: 16, padding: "8px 16px", color: "#166534" }}>{w}</span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            {wordBank.map((w) => (
              <button
                key={w}
                onClick={() => pickWord(w)}
                disabled={picked.includes(w)}
                style={{
                  fontSize: 30, fontWeight: 900, padding: "14px 22px", borderRadius: 20, cursor: picked.includes(w) ? "default" : "pointer",
                  border: "4px solid #f9a8d4", background: "#fff", color: "#831843", fontFamily: "inherit",
                  opacity: picked.includes(w) ? 0.3 : 1,
                }}
              >
                {w}
              </button>
            ))}
          </div>
        </>
      )}

      {screen === "cert" && (
        <CertCard
          name={name}
          title={t("words.certTitle")}
          to={t("words.certTo")}
          body={t("words.certBody")}
          emojiLine="🌷🌻🌺🌼"
          stars={stars}
          total={WORDS_TOTAL}
          fileSlug="words-garden"
          downloadLabel={t("words.downloadCert")}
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
