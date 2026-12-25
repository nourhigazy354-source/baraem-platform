"use client";
import { useRef, useState } from "react";
import Celebration from "@/components/games/Celebration";
import { sound } from "@/lib/games/sound";

export const REMINDER_STEPS = [
  { emoji: "💧", text: "تَوَضَّأْتُ" },
  { emoji: "📖", text: "أَحْضَرْتُ مُصْحَفِي" },
  { emoji: "🧘", text: "جَلَسْتُ بِهُدُوءٍ" },
  { emoji: "📷", text: "فَتَحْتُ الْكَامِيرَا" },
  { emoji: "😊", text: "ابْتَسَمْتُ وَقُلْتُ: بِسْمِ اللهِ" },
];
const GEMS = ["#ef4444", "#3b82f6", "#22c55e", "#a855f7", "#ec4899"];

// بطاقة تذكير متحركة عامة: تاج ذهبي مبتسم، جواهر تُضاء بخطوات الاستعداد.
export default function ReminderCard({ circle, time, day, lesson, student, onComplete }: {
  circle: string; time: string; day?: string; lesson?: string; student: string;
  onComplete?: (steps: string[]) => void;
}) {
  const [lit, setLit] = useState<boolean[]>(Array(5).fill(false));
  const [burst, setBurst] = useState(0);
  const sent = useRef(false);
  const litRef = useRef(lit);
  const done = lit.every(Boolean);
  const count = lit.filter(Boolean).length;

  function tap(i: number) {
    if (litRef.current[i]) return;
    const next = litRef.current.map((v, j) => v || j === i);
    litRef.current = next;
    setLit(next);
    sound.success();
    if (next.every(Boolean)) {
      setBurst((b) => b + 1);
      sound.fanfare();
      if (!sent.current) { sent.current = true; onComplete?.(REMINDER_STEPS.map((s) => s.text)); }
    }
  }

  async function download() {
    const c = document.createElement("canvas"); c.width = 900; c.height = 1125;
    const x = c.getContext("2d"); if (!x) return;
    const g = x.createLinearGradient(0, 0, 0, 1125);
    g.addColorStop(0, "#bae6fd"); g.addColorStop(1, "#fef9c3");
    x.fillStyle = g; x.fillRect(0, 0, 900, 1125);
    x.strokeStyle = "#f59e0b"; x.lineWidth = 14; x.strokeRect(28, 28, 844, 1069);
    x.textAlign = "center"; x.direction = "rtl";
    const logo = new Image(); logo.src = "/baraem-itkan-logo.png";
    await logo.decode().catch(() => {});
    if (logo.naturalWidth) x.drawImage(logo, 330, 55, 240, 202);
    x.fillStyle = "#b45309"; x.font = "900 92px sans-serif"; x.fillText("👑", 450, 390);
    x.fillStyle = "#0f766e"; x.font = "900 62px sans-serif";
    x.fillText("أَنَا جَاهِزٌ لِلْحَلْقَةِ!", 450, 490);
    x.fillStyle = "#78350f"; x.font = "900 76px sans-serif";
    x.fillText(student || "بَطَلُ النُّورِ", 450, 620);
    x.font = "700 46px sans-serif"; x.fillStyle = "#44403c";
    if (circle) x.fillText(circle, 450, 720);
    if (time) x.fillText(`موعدنا ${time}`, 450, 800);
    x.font = "900 54px sans-serif"; x.fillText("⭐ ⭐ ⭐ ⭐ ⭐", 450, 930);
    x.fillStyle = "#0f766e"; x.font = "700 40px sans-serif";
    x.fillText("منصة براعم إتقان 🌿", 450, 1030);
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png"); a.download = "بطاقة-جاهزية-الحلقة.png"; a.click();
  }

  return (
    <div dir="rtl" lang="ar" style={{ position: "relative", overflow: "hidden", borderRadius: 28, padding: "26px 18px 34px", textAlign: "center",
      background: "linear-gradient(180deg,#7dd3fc 0%,#bae6fd 42%,#fef9c3 100%)", boxShadow: "0 18px 44px rgba(2,132,199,.28)" }}>
      <style>{`@keyframes floaty{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-14px) rotate(2deg)}}
        @keyframes spinSlow{to{transform:rotate(360deg)}}
        @keyframes drift{0%{transform:translateX(30px)}100%{transform:translateX(-30px)}}
        @keyframes twinkle{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.25)}}
        @keyframes gemPop{0%{transform:scale(.6)}60%{transform:scale(1.45)}100%{transform:scale(1.15)}}`}</style>
      {done && <Celebration burst={burst} />}
      <div aria-hidden style={{ position: "absolute", top: 14, insetInlineStart: 16, fontSize: 62, animation: "spinSlow 24s linear infinite" }}>☀️</div>
      <div aria-hidden style={{ position: "absolute", top: 26, insetInlineEnd: 18, fontSize: 46, animation: "drift 5s ease-in-out infinite alternate" }}>☁️</div>
      <div aria-hidden style={{ position: "absolute", top: 120, insetInlineStart: 26, fontSize: 24, animation: "twinkle 1.6s infinite" }}>✨</div>
      <div aria-hidden style={{ position: "absolute", top: 160, insetInlineEnd: 30, fontSize: 24, animation: "twinkle 2s infinite" }}>⭐</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/baraem-itkan-logo.png" alt="براعم إتقان" style={{ height: 92, objectFit: "contain", position: "relative" }} />
      <h1 style={{ color: "#075985", fontSize: "clamp(30px,7vw,46px)", margin: "8px 0 2px" }}>تَذْكِيرٌ بِالْحَلْقَةِ 🔔</h1>
      {circle && <p style={{ fontSize: "clamp(24px,6vw,36px)", fontWeight: 900, color: "#b45309", margin: "4px 0" }}>{circle}</p>}
      {student && <p style={{ fontSize: 24, fontWeight: 900, color: "#0f766e", margin: "4px 0" }}>أَهْلًا يَا {student} 🌟</p>}
      {(time || day) && <p style={{ display: "inline-block", background: "#fff", border: "3px solid #f59e0b", borderRadius: 999,
        padding: "8px 24px", fontSize: "clamp(20px,5vw,28px)", fontWeight: 900, color: "#92400e", margin: "10px 0" }}>
        🕑 موعدنا {time}{day ? ` — ${day}` : ""}</p>}
      {lesson && <p style={{ fontSize: 21, fontWeight: 700, color: "#44403c", margin: "4px 0" }}>📚 درسنا: {lesson}</p>}

      <div aria-hidden style={{ position: "relative", width: 230, margin: "14px auto 0", animation: "floaty 3.2s ease-in-out infinite" }}>
        <svg viewBox="0 0 230 150" width="230" height="150">
          <path d="M25 125 L12 45 L70 85 L115 22 L160 85 L218 45 L205 125 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="6" strokeLinejoin="round" />
          <rect x="25" y="118" width="180" height="24" rx="10" fill="#f59e0b" stroke="#d97706" strokeWidth="5" />
          <circle cx="88" cy="96" r="7" fill="#78350f" /><circle cx="142" cy="96" r="7" fill="#78350f" />
          <path d="M95 110 Q115 126 135 110" fill="none" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
          <circle cx="70" cy="108" r="9" fill="#fda4af" opacity=".8" /><circle cx="160" cy="108" r="9" fill="#fda4af" opacity=".8" />
        </svg>
        <div style={{ position: "absolute", insetInline: 18, bottom: 2, display: "flex", justifyContent: "space-between" }}>
          {GEMS.map((color, i) => (
            <span key={i} style={{ width: 24, height: 24, borderRadius: "50%", display: "inline-block",
              background: lit[i] ? color : "#d6d3d1", border: "3px solid #fff",
              boxShadow: lit[i] ? `0 0 18px 6px ${color}` : "none",
              animation: lit[i] ? "gemPop .5s ease forwards" : undefined }} />
          ))}
        </div>
      </div>
      <p style={{ fontWeight: 900, fontSize: 22, color: "#075985", margin: "12px 0 4px" }}>
        {done ? "يَا سَلَام! التَّاجُ كُلُّهُ نُورٌ 👑✨" : "اِضْغَطْ كُلَّ خُطْوَةٍ لِتُضِيءَ جَوَاهِرَ التَّاجِ 💎"}</p>
      <p style={{ margin: "0 0 14px", fontSize: 19, fontWeight: 800, color: "#b45309" }}>{count} من ٥ ⭐</p>

      <div style={{ display: "grid", gap: 12, maxWidth: 480, margin: "0 auto" }}>
        {REMINDER_STEPS.map((s, i) => (
          <button key={i} type="button" onClick={() => tap(i)} aria-pressed={lit[i]}
            style={{ fontFamily: "inherit", fontSize: 23, fontWeight: 900, cursor: lit[i] ? "default" : "pointer",
              padding: "15px 18px", borderRadius: 20, textAlign: "start",
              border: `3px solid ${lit[i] ? "#22c55e" : "#38bdf8"}`,
              background: lit[i] ? "#dcfce7" : "#ffffff", color: "#1c1917",
              transform: lit[i] ? "scale(1.02)" : undefined, transition: "all .25s ease" }}>
            {s.emoji} {s.text} <span style={{ float: "left" }}>{lit[i] ? "✅" : "⬜"}</span>
          </button>
        ))}
      </div>

      {done && (
        <section style={{ margin: "26px auto 0", maxWidth: 480, background: "#fff", border: "4px solid #f59e0b",
          borderRadius: 24, padding: "22px 18px" }}>
          <div style={{ fontSize: 54 }}>🏆👑🌟</div>
          <h2 style={{ color: "#0f766e", margin: "6px 0", fontSize: 30 }}>أَنْتَ جَاهِزٌ يَا بَطَلَ النُّورِ!</h2>
          {student && <p style={{ fontSize: 26, fontWeight: 900, margin: "4px 0" }}>{student}</p>}
          <p style={{ fontSize: 20, margin: "6px 0 16px" }}>نَرَاكَ فِي الْحَلْقَةِ بِإِذْنِ اللهِ 🌸</p>
          <button type="button" onClick={download} className="btn"
            style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 20, padding: "13px 30px" }}>
            ⬇ تَنْزِيلُ بِطَاقَةِ الْجَاهِزِيَّةِ
          </button>
        </section>
      )}
    </div>
  );
}
