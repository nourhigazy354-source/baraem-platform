"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { LETTERS_FIVE, type LetterItem } from "@/lib/games/letters-five";
import type { AnswerEntry } from "@/lib/games/save-result";
import { sound } from "@/lib/games/sound";

const PRAISE = ["أَحْسَنْتِ! ⭐", "بَطَلَة! 🌸", "رَائِع! 🎉", "مُمْتَاز! 👑"];
const LEVELS = [
  { id: "listen", emoji: "👂", key: "letters.level.listen" },
  { id: "choose", emoji: "🎧", key: "letters.level.choose" },
  { id: "match", emoji: "🖼️", key: "letters.level.match" },
  { id: "balloons", emoji: "🎈", key: "letters.level.balloons" },
] as const;

// صوت «سلمى الصغيرة» الحقيقي — ملفات صوتية، لا نطق جهاز
// a01..a05 الحرف + كلمته (النشاط الأول فقط)، a06 اسمعي واختاري، a07 أحسنت،
// a08 حاولي مجددًا، a09 طابقي، a10 فرقعي البالون، a11 نجمة الحروف،
// a12..a16 اسم الحرف فقط، a17..a21 الكلمة فقط (بلا حرف)
let currentAudio: HTMLAudioElement | null = null;
let audioToken = 0;
// إيقاف الصوت السابق نهائيًا: لا يكمل ولا يُكمل سلسلته بعد الانتقال
function stopAudio() {
  audioToken++;
  try {
    if (currentAudio) {
      currentAudio.onended = null;
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
  } catch { /* ignore */ }
  currentAudio = null;
}
function playClip(n: number, then?: () => void) {
  stopAudio();
  const token = audioToken;
  try {
    const a = new Audio(`/audio/letters-five/a${String(n).padStart(2, "0")}.mp3`);
    currentAudio = a;
    a.onended = () => { if (token === audioToken && then) then(); };
    a.play().catch(() => { /* مقاطعة تشغيل سابق */ });
  } catch { /* ignore */ }
}
function playSeq(ns: number[], done?: () => void) {
  if (!ns.length) { done?.(); return; }
  playClip(ns[0], () => (ns.length > 1 ? playSeq(ns.slice(1), done) : done?.()));
}
function letterWordClip(it: LetterItem) { return LETTERS_FIVE.indexOf(it) + 1; }
function letterOnlyClip(it: LetterItem) { return 12 + LETTERS_FIVE.indexOf(it); }
function wordOnlyClip(it: LetterItem) { return 17 + LETTERS_FIVE.indexOf(it); }

// ترتيب ثابت متنوع: الصحيحة لا تكون أولًا دائمًا
function choicesFor(item: LetterItem, round: number): LetterItem[] {
  const i = LETTERS_FIVE.indexOf(item);
  const others = [LETTERS_FIVE[(i + 1) % 5], LETTERS_FIVE[(i + 3) % 5]];
  const arr = [item, ...others];
  const rot = round % 3;
  return [...arr.slice(rot), ...arr.slice(0, rot)];
}
function balloonOrder(round: number): LetterItem[] {
  const rot = round % 5;
  return [...LETTERS_FIVE.slice(rot), ...LETTERS_FIVE.slice(0, rot)];
}

export default function LettersFiveGame({
  name,
  onFinish,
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
  const [wrong, setWrong] = useState("");
  const [locked, setLocked] = useState(false);
  const [tapped, setTapped] = useState<string[]>([]);
  const [popped, setPopped] = useState<string[]>([]);
  const finishedRef = useRef(false);

  const lvl = LEVELS[level];
  const item = LETTERS_FIVE[Math.min(idx, LETTERS_FIVE.length - 1)];
  const choices = useMemo(() => choicesFor(item, idx), [item, idx]);
  const balloons = useMemo(() => balloonOrder(idx), [idx]);

  useEffect(() => () => stopAudio(), []);
  useEffect(() => { if (screen === "cert") playClip(11); }, [screen]);

  function record(q: string, given: string) {
    // Cap at the game total: replaying a finished level must not exceed 20/20.
    setStars((s) => Math.min(s + 1, LETTERS_FIVE.length * LEVELS.length));
    setAnswers((a) => [...a, { q, given, correct: given, type: "letters", section: "letters" }]);
    setPraise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
  }

  function completeLevel() {
    stopAudio();
    setLocked(false);
    const next = doneLevels.map((d, i) => (i === level ? true : d));
    setDoneLevels(next);
    sound.fanfare();
    if (next.every(Boolean)) {
      setScreen("cert");
      if (!finishedRef.current) {
        finishedRef.current = true;
        // النجوم/الإجابات الأخيرة قد لا تكون انعكست بعد في الحالة
        setTimeout(() => {
          setStars((s) => {
            setAnswers((a) => { onFinish(s, a); return a; });
            return s;
          });
        }, 50);
      }
    } else {
      setScreen("map");
    }
  }

  function advance() {
    stopAudio(); // لا يبقى صوت الحرف السابق عند الانتقال للحرف الجديد
    setWrong("");
    setLocked(false);
    if (idx + 1 < LETTERS_FIVE.length) {
      const ni = idx + 1;
      setIdx(ni);
      const nextItem = LETTERS_FIVE[ni];
      // صوت الحرف الجديد فقط / كلمة الصورة الجديدة فقط، متزامن مع المعروض
      if (lvl.id === "choose" || lvl.id === "balloons") setTimeout(() => playClip(letterOnlyClip(nextItem)), 250);
      if (lvl.id === "match") setTimeout(() => playClip(wordOnlyClip(nextItem)), 250);
    } else setTimeout(completeLevel, 400);
  }

  function startLevel(l: number) {
    stopAudio();
    setLevel(l);
    setIdx(0);
    setPraise("");
    setWrong("");
    setLocked(false);
    setTapped([]);
    setPopped([]);
    setScreen("level");
    sound.pop();
    if (LEVELS[l].id === "choose") playSeq([6, letterOnlyClip(LETTERS_FIVE[0])]);
    if (LEVELS[l].id === "match") playSeq([9, wordOnlyClip(LETTERS_FIVE[0])]);
    if (LEVELS[l].id === "balloons") playSeq([10, letterOnlyClip(LETTERS_FIVE[0])]);
  }

  // ١) اسمعي الحرف: اضغطي بطاقة، اسمعي اسم الحرف وكلمته، نجمة لكل حرف
  function tapCard(it: LetterItem) {
    playClip(letterWordClip(it));
    sound.pop();
    if (tapped.includes(it.letter)) return;
    const next = [...tapped, it.letter];
    setTapped(next);
    record(`${t("letters.level.listen")}: ${it.letter}`, `${it.letter} — ${it.word}`);
    if (next.length >= LETTERS_FIVE.length) setTimeout(completeLevel, 2400);
  }

  // ٢) اختاري الحرف الذي تسمعينه / ٣) طابقي الصورة مع حرفها الأول
  function pick(it: LetterItem) {
    if (locked) return;
    if (it.letter === item.letter) {
      setLocked(true);
      sound.success();
      // مدح فقط عند الإجابة الصحيحة — لا يُنطق اسم الحرف السابق أبدًا عند الانتقال
      // (ممنوع: «أحسنت… ألف… باء»)، ثم advance تنطق الحرف/الكلمة الجديد فقط
      const seq = [7];
      record(
        lvl.id === "match" ? `${t("letters.level.match")}: ${item.emoji} ${item.word}` : `${t("letters.level.choose")}: ${item.name}`,
        item.letter
      );
      // الانتقال بعد انتهاء الصوت فعليًا، لا أثناء كلامه
      let moved = false;
      const go = () => { if (!moved) { moved = true; advance(); } };
      playSeq(seq, go);
      setTimeout(go, 4500); // احتياط إن لم يصل حدث الانتهاء
    } else {
      setWrong(it.letter);
      sound.tryAgain();
      playClip(8);
      setTimeout(() => setWrong(""), 900);
    }
  }

  // ٤) فرقعي بالون الحرف الذي تسمعينه
  function popBalloon(it: LetterItem) {
    if (locked || popped.includes(it.letter)) return;
    if (it.letter === item.letter) {
      setLocked(true);
      sound.balloonPop();
      setPopped((p) => [...p, it.letter]);
      record(`${t("letters.level.balloons")}: ${item.name}`, item.letter);
      let moved = false;
      const go = () => { if (!moved) { moved = true; advance(); } };
      // مدح فقط، بلا اسم الحرف السابق؛ advance تنطق الحرف الجديد فقط
      playSeq([7], go);
      setTimeout(go, 4500);
    } else {
      setWrong(it.letter);
      sound.tryAgain();
      playClip(8);
      setTimeout(() => setWrong(""), 900);
    }
  }

  const bigBtn: React.CSSProperties = {
    minWidth: 104, minHeight: 104, fontSize: 64, fontWeight: 900, borderRadius: 28,
    border: "4px solid #fff", color: "#fff", cursor: "pointer",
    boxShadow: "0 6px 0 rgba(0,0,0,.15)", transition: "transform .15s",
  };

  return (
    <div dir="rtl" style={{ textAlign: "center" }}>
      <p style={{ fontSize: 26, fontWeight: 900, margin: "6px 0" }}>
        {"⭐".repeat(Math.min(stars, 10))} {stars} / {LETTERS_FIVE.length * LEVELS.length}
      </p>
      {praise && screen === "level" && <p style={{ fontSize: 28, fontWeight: 900, color: "#0f766e" }}>{praise}</p>}

      {screen === "map" && (
        <>
          <h2 style={{ fontSize: 30 }}>{t("letters.mapTitle")}</h2>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", margin: "10px 0 18px" }}>
            {LETTERS_FIVE.map((it) => (
              <span key={it.letter} style={{ fontSize: 44, fontWeight: 900, color: it.color }}>{it.letter}</span>
            ))}
          </div>
          <div style={{ display: "grid", gap: 14, maxWidth: 440, margin: "0 auto" }}>
            {LEVELS.map((l, i) => (
              <button
                key={l.id}
                onClick={() => startLevel(i)}
                disabled={doneLevels[i]}
                style={{
                  fontSize: 26, fontWeight: 900, padding: "18px 14px", borderRadius: 24, cursor: doneLevels[i] ? "default" : "pointer",
                  border: "3px solid #99f6e4", background: doneLevels[i] ? "#ecfdf5" : "#fff", color: "#134e4a",
                  opacity: doneLevels[i] ? 0.75 : 1,
                }}
              >
                {l.emoji} {t(l.key)} {doneLevels[i] ? "✅⭐" : ""}
              </button>
            ))}
          </div>
        </>
      )}

      {screen === "level" && lvl.id === "listen" && (
        <>
          <h2 style={{ fontSize: 28 }}>{t("letters.listenHint")}</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", marginTop: 16 }}>
            {LETTERS_FIVE.map((it) => (
              <button key={it.letter} onClick={() => tapCard(it)} style={{ ...bigBtn, background: it.color, opacity: tapped.includes(it.letter) ? 0.85 : 1 }} aria-label={`${it.name} ${it.word}`}>
                {it.letter}
                <span style={{ display: "block", fontSize: 40 }}>{it.emoji}</span>
                {tapped.includes(it.letter) && <span style={{ display: "block", fontSize: 26 }}>⭐</span>}
              </button>
            ))}
          </div>
        </>
      )}

      {screen === "level" && lvl.id === "choose" && (
        <>
          <h2 style={{ fontSize: 28 }}>{t("letters.chooseHint")}</h2>
          <button
            onClick={() => playSeq([6, letterOnlyClip(item)])}
            style={{ fontSize: 26, fontWeight: 900, padding: "14px 28px", borderRadius: 999, border: "none", background: "#0f766e", color: "#fff", cursor: "pointer", margin: "12px 0 20px" }}
          >
            🔊 {t("letters.listenLetter")}
          </button>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            {choices.map((it) => (
              <button key={it.letter} onClick={() => pick(it)} style={{ ...bigBtn, background: it.color, transform: wrong === it.letter ? "scale(.92) rotate(-4deg)" : undefined }} aria-label={it.name}>
                {it.letter}
              </button>
            ))}
          </div>
        </>
      )}

      {screen === "level" && lvl.id === "match" && (
        <>
          <h2 style={{ fontSize: 28 }}>{t("letters.matchHint")}</h2>
          <button
            onClick={() => playClip(wordOnlyClip(item))}
            style={{ background: "#fff7ed", border: "4px solid #fed7aa", borderRadius: 32, padding: "10px 34px", cursor: "pointer", margin: "10px 0 20px" }}
            aria-label={item.word}
          >
            <span style={{ fontSize: 96, display: "block", lineHeight: 1.15 }}>{item.emoji}</span>
            <span style={{ fontSize: 34, fontWeight: 900, color: "#9a3412" }}>{item.word} 🔊</span>
          </button>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            {choices.map((it) => (
              <button key={it.letter} onClick={() => pick(it)} style={{ ...bigBtn, background: it.color, transform: wrong === it.letter ? "scale(.92) rotate(-4deg)" : undefined }} aria-label={it.name}>
                {it.letter}
              </button>
            ))}
          </div>
        </>
      )}

      {screen === "level" && lvl.id === "balloons" && (
        <>
          <h2 style={{ fontSize: 28 }}>{t("letters.balloonsHint")}</h2>
          <button
            onClick={() => playSeq([10, letterOnlyClip(item)])}
            style={{ fontSize: 26, fontWeight: 900, padding: "14px 28px", borderRadius: 999, border: "none", background: "#0f766e", color: "#fff", cursor: "pointer", margin: "12px 0 20px" }}
          >
            🔊 {t("letters.listenLetter")}
          </button>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            {balloons.map((it) =>
              popped.includes(it.letter) ? (
                <span key={it.letter} style={{ width: 104, fontSize: 52, alignSelf: "center" }}>💥⭐</span>
              ) : (
                <button
                  key={it.letter}
                  onClick={() => popBalloon(it)}
                  aria-label={it.name}
                  style={{
                    width: 104, height: 132, fontSize: 58, fontWeight: 900, color: "#fff", cursor: "pointer",
                    background: it.color, border: "4px solid #fff",
                    borderRadius: "50% 50% 50% 50% / 58% 58% 42% 42%",
                    boxShadow: "0 6px 0 rgba(0,0,0,.15)",
                    transform: wrong === it.letter ? "scale(.92) rotate(-5deg)" : undefined,
                    transition: "transform .15s",
                  }}
                >
                  {it.letter}
                </button>
              )
            )}
          </div>
        </>
      )}

      {screen === "cert" && (
        <div style={{ background: "#fffbeb", border: "5px dashed #f59e0b", borderRadius: 32, padding: "28px 18px", maxWidth: 520, margin: "18px auto" }}>
          <div style={{ fontSize: 72 }}>👑🌸⭐</div>
          <h2 style={{ fontSize: 32, color: "#92400e" }}>{t("letters.certTitle")}</h2>
          <p style={{ fontSize: 24 }}>{t("letters.certTo")}</p>
          <p style={{ fontSize: 40, fontWeight: 900, color: "#0f766e" }}>{name || "🌸"}</p>
          <p style={{ fontSize: 24 }}>
            {LETTERS_FIVE.map((it) => `${it.letter} ${it.emoji}`).join("  ")}
          </p>
          <p style={{ fontSize: 24 }}>{t("letters.certBody")}</p>
        </div>
      )}
    </div>
  );
}
