"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { FATHA_AUDIO, FATHA_LEVELS, FATHA_TOTAL, letterClusters } from "@/lib/games/fatha-sukun";
import type { AnswerEntry } from "@/lib/games/save-result";
import { sound } from "@/lib/games/sound";

const COLORS = ["#f59e0b", "#ec4899", "#14b8a6", "#8b5cf6", "#ef4444", "#3b82f6", "#22c55e", "#f97316"];
const LEVEL_EMOJI = ["👂", "🃏", "🎧", "🎯", "🎈", "👑"];
const PRAISE = ["أَحْسَنْتِ! ⭐", "بَطَلَة! 🌸", "رَائِع! 🎉", "مُمْتَاز! 👑"];

// قارئة عربية واضحة وبطيئة: ملف صوت حقيقي لكل كلمة، وصوت الجهاز احتياطي فقط
let currentAudio: HTMLAudioElement | null = null;
function speak(text: string, onEnd?: () => void) {
  const src = FATHA_AUDIO[text];
  if (src) {
    try {
      currentAudio?.pause();
      const a = new Audio(src);
      currentAudio = a;
      a.onended = () => onEnd?.();
      a.onerror = () => speakFallback(text, onEnd);
      void a.play().catch(() => speakFallback(text, onEnd));
      return true;
    } catch { /* fall through */ }
  }
  return speakFallback(text, onEnd);
}
function speakFallback(text: string, onEnd?: () => void) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) { onEnd?.(); return false; }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ar-SA";
    u.rate = 0.62;
    u.pitch = 1.15;
    const ar = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("ar"));
    if (ar) u.voice = ar;
    u.onend = () => onEnd?.();
    u.onerror = () => onEnd?.();
    synth.speak(u);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export default function FathaSukunGame({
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
  const [doneLevels, setDoneLevels] = useState<boolean[]>(() => FATHA_LEVELS.map(() => false));
  const [stars, setStars] = useState(0);
  const [answers, setAnswers] = useState<AnswerEntry[]>([]);
  const [phase, setPhase] = useState<"listen" | "repeat" | "praise">("listen");
  const [count, setCount] = useState(0);
  const [picked, setPicked] = useState<string>("");
  const [wrong, setWrong] = useState<string>("");
  const [popped, setPopped] = useState<boolean[]>([]);
  const [used, setUsed] = useState<string[]>([]);
  const [praise, setPraise] = useState("");
  const [voiceOk, setVoiceOk] = useState(true);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const lvl = FATHA_LEVELS[level];
  const word = lvl.words[Math.min(idx, lvl.words.length - 1)];

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); try { window.speechSynthesis?.cancel(); } catch { /* ignore */ } }, []);

  const choices = useMemo(() => {
    if (lvl.id !== "choose") return [];
    const others = lvl.words.filter((w) => w !== word);
    const picks = [others[(idx + 1) % others.length], others[(idx + 3) % others.length]];
    const arr = [word, ...picks];
    // ترتيب ثابت متنوع بحسب الجولة حتى لا تكون الصحيحة أولاً دائماً
    const rot = idx % 3;
    return [...arr.slice(rot), ...arr.slice(0, rot)];
  }, [lvl, word, idx]);

  function startLevel(l: number) {
    setLevel(l);
    setIdx(0);
    setPhase("listen");
    setPicked("");
    setWrong("");
    setPopped(FATHA_LEVELS[l].words.map(() => false));
    setUsed([]);
    setScreen("level");
    sound.pop();
  }

  function award(q: string, given: string) {
    setStars((s) => s + 1);
    setAnswers((a) => [...a, { q, given, correct: given, type: "fatha", section: "fatha" }]);
    setPraise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
    setPhase("praise");
    sound.success();
    setTimeout(() => {
      if (idx + 1 < lvl.words.length) {
        setIdx(idx + 1);
        setPhase("listen");
        setPicked("");
        setWrong("");
      } else {
        const next = doneLevels.map((d, i) => (i === level ? true : d));
        setDoneLevels(next);
        sound.fanfare();
        setScreen(next.every(Boolean) ? "cert" : "map");
      }
    }, 1100);
  }

  // اسمعي ثم دورك: القارئ يقرأ، ثم عدّاد بصري وهي تردد، ثم زر أعدتُ
  function listenThenRepeat() {
    const ok = speak(word, () => {
      setPhase("repeat");
      setCount(3);
      if (timer.current) clearInterval(timer.current);
      timer.current = setInterval(() => {
        setCount((c) => {
          if (c <= 1) { if (timer.current) clearInterval(timer.current); return 0; }
          return c - 1;
        });
      }, 900);
    });
    setVoiceOk(ok);
    if (!ok) setPhase("repeat");
  }

  function hearWord(w: string) {
    setVoiceOk(speak(w));
  }

  async function downloadCert() {
    const c = canvasRef.current;
    const x = c?.getContext("2d");
    if (!c || !x) return;
    const W = c.width, H = c.height;
    const grad = x.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#fffbeb"); grad.addColorStop(1, "#fef3c7");
    x.fillStyle = grad; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#0f766e"; x.lineWidth = 16; x.strokeRect(26, 26, W - 52, H - 52);
    x.strokeStyle = "#f59e0b"; x.lineWidth = 4; x.strokeRect(52, 52, W - 104, H - 104);
    x.textAlign = "center";
    const logo = await new Promise<HTMLImageElement | null>((res) => {
      const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null);
      img.src = "/baraem-itkan-logo.png";
    });
    if (logo && logo.naturalWidth > 0) {
      const lw = 300, lh = (logo.naturalHeight / logo.naturalWidth) * lw;
      x.drawImage(logo, (W - lw) / 2, 80, lw, lh);
    }
    x.fillStyle = "#92400e"; x.font = "900 62px system-ui, sans-serif";
    x.fillText(t("fatha.certTitle"), W / 2, 470);
    x.font = "80px serif"; x.fillText("👑 🏆 ⭐", W / 2, 580);
    x.fillStyle = "#0f766e"; x.font = "700 40px system-ui, sans-serif";
    x.fillText(t("fatha.certTo"), W / 2, 680);
    x.fillStyle = "#1f2937"; x.font = "900 76px system-ui, sans-serif";
    x.fillText(name, W / 2, 790);
    x.fillStyle = "#374151"; x.font = "600 38px system-ui, sans-serif";
    x.fillText(t("fatha.certBody"), W / 2, 890);
    x.fillText(t("fatha.certStars", { n: stars, total: FATHA_TOTAL }), W / 2, 960);
    x.fillStyle = "#6b7280"; x.font = "600 32px system-ui, sans-serif";
    x.fillText(new Date().toLocaleDateString("ar"), W / 2, 1040);
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `fatha-sukun-certificate-${name}.png`;
    a.click();
    sound.success();
  }

  const bigBtn: React.CSSProperties = { border: 0, cursor: "pointer", fontSize: 24, fontFamily: "inherit", padding: "16px 30px", borderRadius: 999 };
  const wordCard = (color: string): React.CSSProperties => ({
    background: "#fff", border: `5px solid ${color}`, borderRadius: 28,
    padding: "26px 18px", fontSize: 64, fontWeight: 900, color: "#1f2937",
    textAlign: "center", lineHeight: 1.5, direction: "rtl",
  });

  if (screen === "cert") {
    return (
      <div className="note" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 72 }}>🏆👑🎉</div>
        <h2 style={{ color: "#92400e" }}>{t("fatha.certTitle")}</h2>
        <p style={{ fontSize: 22 }}>{t("fatha.certTo")}</p>
        <p style={{ fontSize: 36, fontWeight: 900 }}>{name}</p>
        <p style={{ fontSize: 21 }}>{t("fatha.certBody")}</p>
        <p style={{ fontSize: 24 }}>{"⭐".repeat(5)} {t("fatha.certStars", { n: stars, total: FATHA_TOTAL })}</p>
        <canvas ref={canvasRef} width={900} height={1125} style={{ display: "none" }} />
        <p style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn" style={bigBtn} onClick={() => void downloadCert()}>{t("fatha.downloadCert")}</button>
          <button className="btn" style={{ ...bigBtn, background: "#0f766e" }} onClick={() => onFinish(stars, answers)}>{t("play.finishSend")}</button>
        </p>
      </div>
    );
  }

  if (screen === "map") {
    return (
      <div className="note" style={{ textAlign: "center" }}>
        <style>{`@keyframes fathaFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}`}</style>
        <h2 style={{ fontSize: 30 }}>{t("fatha.mapTitle")}</h2>
        <p style={{ fontSize: 24 }}>⭐ {stars} / {FATHA_TOTAL}</p>
        {!voiceOk && <p style={{ fontSize: 17, color: "#b45309" }}>{t("fatha.noVoice")}</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 14, marginTop: 16 }}>
          {FATHA_LEVELS.map((l, i) => {
            const unlocked = i === 0 || doneLevels[i - 1] || doneLevels[i];
            return (
              <button
                key={l.id}
                disabled={!unlocked || doneLevels[i]}
                onClick={() => startLevel(i)}
                style={{
                  border: `4px solid ${COLORS[i]}`, borderRadius: 24, padding: "18px 10px",
                  background: doneLevels[i] ? "#fef3c7" : "#fff", cursor: unlocked && !doneLevels[i] ? "pointer" : "default",
                  fontFamily: "inherit", opacity: unlocked ? 1 : 0.45,
                  animation: unlocked && !doneLevels[i] ? "fathaFloat 2.4s ease-in-out infinite" : undefined,
                }}
              >
                <div style={{ fontSize: 46 }}>{doneLevels[i] ? "⭐" : unlocked ? LEVEL_EMOJI[i] : "🔒"}</div>
                <div style={{ fontSize: 21, fontWeight: 900 }}>{t("fatha.level." + l.id)}</div>
                <div style={{ fontSize: 16, color: "#6b7280" }}>{l.words.length} ⭐</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // شاشة المستوى
  const color = COLORS[level];
  return (
    <div className="note" style={{ textAlign: "center" }}>
      <style>{`@keyframes fathaFloat{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-16px) rotate(2deg)}}
        @keyframes fathaPop{0%{transform:scale(.6)}60%{transform:scale(1.15)}100%{transform:scale(1)}}`}</style>
      <p style={{ fontSize: 20, margin: "4px 0" }}>
        {LEVEL_EMOJI[level]} {t("fatha.level." + lvl.id)} — {idx + 1} / {lvl.words.length} &nbsp; ⭐ {stars}
      </p>
      <div style={{ height: 14, background: "#e5e7eb", borderRadius: 999, overflow: "hidden", margin: "8px 0 18px" }}>
        <div style={{ height: "100%", width: `${(idx / lvl.words.length) * 100}%`, background: color, transition: "width .4s" }} />
      </div>
      {!voiceOk && <p style={{ fontSize: 16, color: "#b45309" }}>{t("fatha.noVoice")}</p>}

      {phase === "praise" ? (
        <div style={{ fontSize: 52, fontWeight: 900, padding: "50px 0", animation: "fathaPop .5s ease" }}>{praise}</div>
      ) : lvl.id === "repeat" || lvl.id === "golden" ? (
        <>
          <p style={{ fontSize: 22 }}>{phase === "listen" ? t("fatha.listenHint") : t("fatha.yourTurn")}</p>
          <div style={wordCard(color)}>{word}</div>
          {phase === "listen" ? (
            <p><button className="btn" style={{ ...bigBtn, background: color }} onClick={listenThenRepeat}>{t("fatha.listen")}</button></p>
          ) : (
            <>
              <div style={{ fontSize: 54, minHeight: 70 }}>{count > 0 ? "🎤 " + "⏳".repeat(count) : "🎤 ⭐"}</div>
              <p style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                <button className="btn" style={{ ...bigBtn, background: "#9ca3af" }} onClick={listenThenRepeat}>{t("fatha.listenAgain")}</button>
                <button className="btn" style={{ ...bigBtn, background: "#16a34a" }} onClick={() => award(`${t("fatha.level." + lvl.id)}: ${word}`, t("fatha.repeated"))}>{t("fatha.iRepeated")}</button>
              </p>
            </>
          )}
        </>
      ) : lvl.id === "cards" ? (
        <>
          <p style={{ fontSize: 22 }}>{t("fatha.cardsHint")}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 12 }}>
            {lvl.words.map((w, i) => (
              <button
                key={w}
                disabled={used.includes(w)}
                onClick={() => { hearWord(w); setPicked(w); sound.pop(); }}
                style={{
                  border: `5px solid ${COLORS[i % COLORS.length]}`, borderRadius: 22, background: used.includes(w) ? "#dcfce7" : picked === w ? "#fef3c7" : "#fff", opacity: used.includes(w) ? 0.65 : 1,
                  fontSize: 40, fontWeight: 900, padding: "20px 6px", cursor: "pointer", fontFamily: "inherit", direction: "rtl",
                  transform: picked === w ? "scale(1.06)" : undefined, transition: "transform .2s",
                }}
              >
                {w} 🔊
              </button>
            ))}
          </div>
          {picked && (
            <p style={{ fontSize: 22 }}>
              {t("fatha.yourTurn")}{" "}
              <button className="btn" style={{ ...bigBtn, background: "#16a34a" }} onClick={() => { const w = picked; setPicked(""); setUsed([...used, w]); award(`${t("fatha.level.cards")}: ${w}`, t("fatha.repeated")); }}>
                {t("fatha.iRepeated")}
              </button>
            </p>
          )}
          <p style={{ fontSize: 17, color: "#6b7280" }}>{idx} / {lvl.words.length} ⭐</p>
        </>
      ) : lvl.id === "choose" ? (
        <>
          <p style={{ fontSize: 22 }}>{t("fatha.chooseHint")}</p>
          <p><button className="btn" style={{ ...bigBtn, background: color }} onClick={() => hearWord(word)}>{t("fatha.listenWord")}</button></p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 12 }}>
            {choices.map((w, i) => (
              <button
                key={w}
                onClick={() => {
                  if (w === word) award(`${t("fatha.level.choose")}: ${word}`, w);
                  else { setWrong(w); sound.tryAgain(); }
                }}
                style={{
                  border: `5px solid ${wrong === w ? "#ef4444" : COLORS[i % COLORS.length]}`, borderRadius: 22,
                  background: wrong === w ? "#fee2e2" : "#fff", fontSize: 42, fontWeight: 900,
                  padding: "22px 6px", cursor: "pointer", fontFamily: "inherit", direction: "rtl",
                }}
              >
                {w}
              </button>
            ))}
          </div>
          {wrong && <p style={{ fontSize: 22 }}>{t("fatha.tryAgain")}</p>}
        </>
      ) : lvl.id === "hunt" ? (
        <>
          <p style={{ fontSize: 22 }}>{t("fatha.huntHint")}</p>
          <p><button className="btn" style={{ ...bigBtn, background: color }} onClick={() => hearWord(word)}>{t("fatha.listenWord")}</button></p>
          <div dir="rtl" style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap", margin: "14px 0" }}>
            {letterClusters(word).map((c, i) => (
              <button
                key={i}
                onClick={() => {
                  if (c.sakin) award(`${t("fatha.level.hunt")}: ${word}`, c.text);
                  else { setWrong(String(i)); sound.tryAgain(); }
                }}
                style={{
                  border: `5px solid ${wrong === String(i) ? "#ef4444" : color}`, borderRadius: 22,
                  background: wrong === String(i) ? "#fee2e2" : "#fff", fontSize: 58, fontWeight: 900,
                  minWidth: 92, padding: "16px 8px", cursor: "pointer", fontFamily: "inherit",
                }}
              >
                {c.text}
              </button>
            ))}
          </div>
          {wrong && <p style={{ fontSize: 22 }}>{t("fatha.huntTry")}</p>}
        </>
      ) : (
        // بالونات الكلمات
        <>
          <p style={{ fontSize: 22 }}>{t("fatha.balloonsHint")}</p>
          <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap", padding: "10px 0 4px" }}>
            {lvl.words.map((w, i) => (
              <button
                key={w}
                disabled={popped[i]}
                onClick={() => {
                  sound.balloonPop();
                  hearWord(w);
                  setPopped(popped.map((p, j) => (j === i ? true : p)));
                  setPicked(w);
                }}
                style={{
                  border: 0, cursor: popped[i] ? "default" : "pointer", fontFamily: "inherit",
                  width: 118, height: 142, borderRadius: "50% 50% 50% 50% / 55% 55% 45% 45%",
                  background: popped[i] ? "#e5e7eb" : COLORS[i % COLORS.length],
                  color: popped[i] ? "#9ca3af" : "#fff", fontSize: 34, fontWeight: 900, direction: "rtl",
                  animation: popped[i] ? undefined : `fathaFloat ${2 + i * 0.35}s ease-in-out infinite`,
                }}
              >
                {popped[i] ? "⭐" : w}
              </button>
            ))}
          </div>
          {picked && (
            <p style={{ fontSize: 22 }}>
              {t("fatha.yourTurn")}{" "}
              <button className="btn" style={{ ...bigBtn, background: "#16a34a" }} onClick={() => { const w = picked; setPicked(""); award(`${t("fatha.level.balloons")}: ${w}`, t("fatha.repeated")); }}>
                {t("fatha.iRepeated")}
              </button>
            </p>
          )}
        </>
      )}
    </div>
  );
}
