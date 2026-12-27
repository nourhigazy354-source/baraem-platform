"use client";
import { useEffect, useRef, useState } from "react";
import { FETCH_ITEMS } from "@/lib/games/fetch-race";
import type { AnswerEntry } from "@/lib/games/save-result";

type Phase = "idle" | "count" | "show" | "found";
type Player = { name: string; stars: number };

function shuffledDeck(): number[] {
  const a = FETCH_ITEMS.map((_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// سباق الإحضار: المعلمة تعرض صورة شيء، والطلاب يحضرونه من البيت، والأسرع ينال نجمة.
export default function FetchRaceGame({
  onFinish,
}: {
  onFinish: (score: number, answers?: AnswerEntry[], totalOverride?: number) => void;
}) {
  const [deck, setDeck] = useState<number[]>(() => shuffledDeck());
  const [pos, setPos] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(3);
  const [hidden, setHidden] = useState(false);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [finalTime, setFinalTime] = useState(0);
  const [round, setRound] = useState(1);
  const [players, setPlayers] = useState<Player[]>([]);
  const [input, setInput] = useState("");
  const [winner, setWinner] = useState("");
  const startRef = useRef(0);
  const answersRef = useRef<AnswerEntry[]>([]);
  const mutedRef = useRef(false);
  mutedRef.current = muted;

  const item = FETCH_ITEMS[deck[pos]];

  function beep(freq: number, dur = 0.18, delay = 0, type: OscillatorType = "triangle") {
    if (mutedRef.current) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const c = new AC();
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.value = freq;
      const t0 = c.currentTime + delay;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(c.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
      o.onended = () => void c.close();
    } catch {
      /* الصوت اختياري */
    }
  }

  useEffect(() => {
    if (phase !== "show") return;
    const id = setInterval(() => setElapsed((Date.now() - startRef.current) / 1000), 100);
    return () => clearInterval(id);
  }, [phase]);

  function startRound() {
    setWinner("");
    setHidden(false);
    setElapsed(0);
    setPhase("count");
    setCount(3);
    beep(440, 0.16);
    setTimeout(() => { setCount(2); beep(440, 0.16); }, 750);
    setTimeout(() => { setCount(1); beep(440, 0.16); }, 1500);
    setTimeout(() => {
      setPhase("show");
      startRef.current = Date.now();
      beep(880, 0.35, 0, "square");
      beep(1174, 0.4, 0.12, "square");
    }, 2250);
  }

  function found() {
    const t = (Date.now() - startRef.current) / 1000;
    setFinalTime(t);
    setElapsed(t);
    setPhase("found");
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => beep(f, 0.35, i * 0.13));
  }

  function award(name: string) {
    if (phase !== "found" || winner) return;
    setWinner(name);
    setPlayers((ps) => ps.map((p) => (p.name === name ? { ...p, stars: p.stars + 1 } : p)));
    answersRef.current.push({
      q: `الجولة ${round}: أحضروا ${item.name} ${item.emoji}`,
      given: `الفائز: ${name}`,
      correct: `الوقت: ${finalTime.toFixed(1)} ثانية`,
      section: "سباق الإحضار",
    });
    beep(1318, 0.3);
  }

  function nextRound() {
    if (phase === "found" && !winner) {
      answersRef.current.push({
        q: `الجولة ${round}: أحضروا ${item.name} ${item.emoji}`,
        given: "لم تُمنح نجمة",
        correct: `الوقت: ${finalTime.toFixed(1)} ثانية`,
        section: "سباق الإحضار",
      });
    }
    if (pos + 1 >= deck.length) {
      setDeck(shuffledDeck());
      setPos(0);
    } else {
      setPos(pos + 1);
    }
    setRound((r) => r + 1);
    setWinner("");
    setPhase("idle");
    setElapsed(0);
  }

  function addPlayer() {
    const n = input.trim();
    if (!n || players.some((p) => p.name === n)) return;
    setPlayers((ps) => [...ps, { name: n, stars: 0 }]);
    setInput("");
  }

  function finishGame() {
    if (phase === "found" && !winner) {
      answersRef.current.push({
        q: `الجولة ${round}: أحضروا ${item.name} ${item.emoji}`,
        given: "لم تُمنح نجمة",
        correct: `الوقت: ${finalTime.toFixed(1)} ثانية`,
        section: "سباق الإحضار",
      });
    }
    const rounds = answersRef.current.length;
    const stars = players.reduce((s, p) => s + p.stars, 0);
    onFinish(stars, answersRef.current, Math.max(1, rounds));
  }

  const sorted = [...players].sort((a, b) => b.stars - a.stars);
  const medals = ["🥇", "🥈", "🥉"];
  const bigBtn: React.CSSProperties = {
    border: 0, cursor: "pointer", fontFamily: "inherit", fontWeight: 900,
    borderRadius: 999, padding: "16px 30px", fontSize: 24, color: "#fff",
    background: "linear-gradient(135deg,#0d9488,#14b8a6)", boxShadow: "0 6px 18px rgba(13,148,136,.35)",
  };
  const smallBtn: React.CSSProperties = {
    border: "2px solid #14b8a6", cursor: "pointer", fontFamily: "inherit", fontWeight: 800,
    borderRadius: 999, padding: "9px 18px", fontSize: 17, color: "#0f766e", background: "#fff",
  };

  return (
    <div>
      <style>{`@keyframes frPop{0%{transform:scale(.4)}60%{transform:scale(1.15)}100%{transform:scale(1)}}@keyframes frFall{0%{transform:translateY(-10px) rotate(0);opacity:1}100%{transform:translateY(190px) rotate(240deg);opacity:0}}.fr-pop{animation:frPop .45s ease}.fr-star{position:absolute;top:0;font-size:30px;animation:frFall 1.6s ease-in forwards}`}</style>
      <p className="sub" style={{ textAlign: "center", fontSize: 19 }}>
        اِضغطي «ابدئي الجولة»، وسيظهر شيءٌ من البيت… مَن يُحضره أولًا يفوز بالنجمة! 🏃
      </p>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ flex: "2 1 340px", textAlign: "center", background: "linear-gradient(160deg,#fff7ed,#ecfdf5)", border: "3px solid #5eead4", borderRadius: 26, padding: "22px 14px", position: "relative", overflow: "hidden", minHeight: 380 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 900, color: "#0f766e", fontSize: 18 }}>
            <span>الجولة {round}</span>
            <span>تبقّى {deck.length - pos} من {deck.length}</span>
            <button onClick={() => setMuted(!muted)} style={{ ...smallBtn, padding: "4px 14px", fontSize: 16 }} aria-label="كتم الصوت">
              {muted ? "🔇" : "🔊"}
            </button>
          </div>

          {phase === "idle" && (
            <div style={{ padding: "46px 0 30px" }}>
              <div style={{ fontSize: 92 }}>🏁</div>
              <p style={{ fontSize: 24, fontWeight: 900, color: "#134e4a" }}>هل أنتم مستعدّون يا أبطال؟</p>
              <button style={bigBtn} onClick={startRound}>▶ ابدئي الجولة</button>
            </div>
          )}

          {phase === "count" && (
            <div style={{ padding: "30px 0" }}>
              <div key={count} className="fr-pop" style={{ fontSize: 170, fontWeight: 900, color: "#f59e0b", lineHeight: 1.15 }}>
                {["٣", "٢", "١"][3 - count]}
              </div>
              <p style={{ fontSize: 24, fontWeight: 900 }}>استعدّوا… 👀</p>
            </div>
          )}

          {(phase === "show" || phase === "found") && (
            <div>
              {phase === "found" && ["⭐", "🎉", "⭐", "✨", "🏆", "⭐", "🎊", "✨"].map((s, i) => (
                <span key={i} className="fr-star" style={{ insetInlineStart: `${6 + i * 12}%`, animationDelay: `${i * 0.12}s` }}>{s}</span>
              ))}
              <div className="fr-pop" style={{ fontSize: 150, lineHeight: 1.2, filter: hidden && phase === "show" ? "blur(26px)" : "none" }}>
                {item.emoji}
              </div>
              <div style={{ fontSize: 46, fontWeight: 900, color: "#134e4a" }}>
                {hidden && phase === "show" ? "؟؟؟" : item.name}
              </div>
              <div style={{ fontSize: 34, fontWeight: 900, color: phase === "found" ? "#d97706" : "#0f766e", margin: "8px 0 14px" }}>
                ⏱️ {(phase === "found" ? finalTime : elapsed).toFixed(1)} ثانية
              </div>
              {phase === "show" && (
                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                  <button style={{ ...bigBtn, background: "linear-gradient(135deg,#f59e0b,#f97316)", boxShadow: "0 6px 18px rgba(249,115,22,.4)" }} onClick={found}>
                    وجدها بطل! 🏆
                  </button>
                  <button style={smallBtn} onClick={() => setHidden(!hidden)}>
                    {hidden ? "👀 إظهار الصورة" : "🙈 إخفاء الصورة"}
                  </button>
                </div>
              )}
              {phase === "found" && (
                <div>
                  <p style={{ fontSize: 25, fontWeight: 900, color: "#b45309", margin: "4px 0 12px" }}>
                    {winner ? `🎉 أحسنت يا ${winner}! النجمة لك ⭐` : "مَن الأسرع؟ اضغطي اسم الفائز في لوحة النجوم 👈"}
                  </p>
                  <button style={bigBtn} onClick={nextRound}>الجولة التالية ⏭️</button>
                </div>
              )}
            </div>
          )}
        </div>

        <aside style={{ flex: "1 1 230px", background: "#fffbeb", border: "3px solid #fcd34d", borderRadius: 26, padding: 16 }}>
          <h3 style={{ margin: "0 0 10px", color: "#92400e", fontSize: 22 }}>⭐ لوحة النجوم</h3>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addPlayer()}
              placeholder="اسم الطالب"
              style={{ flex: 1, minWidth: 0, fontSize: 18, padding: "10px 12px", borderRadius: 14, border: "2px solid #f59e0b", fontFamily: "inherit", textAlign: "center" }}
            />
            <button style={{ ...smallBtn, borderColor: "#f59e0b", color: "#92400e" }} onClick={addPlayer}>＋ أضيفي</button>
          </div>
          {sorted.length === 0 && <p className="sub" style={{ textAlign: "center" }}>أضيفي أسماء الطلاب هنا 🌸</p>}
          <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
            {sorted.map((p, i) => (
              <button
                key={p.name}
                onClick={() => award(p.name)}
                disabled={phase !== "found" || !!winner}
                style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8,
                  fontFamily: "inherit", fontSize: 20, fontWeight: 900, padding: "11px 14px",
                  borderRadius: 16, border: "2px solid #fde68a", background: winner === p.name ? "#fef3c7" : "#fff",
                  cursor: phase === "found" && !winner ? "pointer" : "default", color: "#78350f",
                }}
              >
                <span>{medals[i] || "🌟"} {p.name}</span>
                <span>{"⭐".repeat(Math.min(p.stars, 10))}{p.stars > 10 ? ` ×${p.stars}` : ""} {p.stars === 0 ? "٠" : ""}</span>
              </button>
            ))}
          </div>
          {players.length > 0 && (
            <button
              style={{ ...smallBtn, marginTop: 12, borderColor: "#fca5a5", color: "#b91c1c" }}
              onClick={() => setPlayers((ps) => ps.map((p) => ({ ...p, stars: 0 })))}
            >
              🔄 تصفير النجوم
            </button>
          )}
        </aside>
      </div>

      <div style={{ textAlign: "center", marginTop: 18 }}>
        <button style={{ ...bigBtn, background: "linear-gradient(135deg,#7c3aed,#a855f7)", boxShadow: "0 6px 18px rgba(147,51,234,.35)" }} onClick={finishGame}>
          🏁 إنهاء اللعبة وإرسال النتيجة
        </button>
      </div>
    </div>
  );
}
