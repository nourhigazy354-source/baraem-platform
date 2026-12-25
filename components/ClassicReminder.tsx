"use client";
import { useRef, useState } from "react";
import Celebration from "@/components/games/Celebration";
import { sound } from "@/lib/games/sound";

export const CLASSIC_ITEMS = [
  { emoji: "💧", text: "تَوَضَّأْتُ" }, { emoji: "📖", text: "أَحْضَرْتُ مُصْحَفِي" },
  { emoji: "✏️", text: "أَحْضَرْتُ قَلَمِي" }, { emoji: "📓", text: "أَحْضَرْتُ دَفْتَرِي" },
  { emoji: "🪑", text: "جَلَسْتُ فِي مَكَانِي" }, { emoji: "🤫", text: "جَلَسْتُ بِهُدُوءٍ" },
  { emoji: "📷", text: "فَتَحْتُ الْكَامِيرَا" }, { emoji: "🎧", text: "سَمِعْتُ مُعَلِّمَتِي" },
  { emoji: "😊", text: "ابْتَسَمْتُ" }, { emoji: "🌸", text: "قُلْتُ: بِسْمِ اللهِ" },
];

// التذكير السابق بنسخته العامة: ٣ مشاهد، لعبة جهّز نفسك، ١٠ نجوم، بلا صور.
export default function ClassicReminder({ circle, time, day, lesson, student, onComplete }: {
  circle: string; time: string; day?: string; lesson?: string; student: string;
  onComplete?: (steps: string[]) => void;
}) {
  const [scene, setScene] = useState(0);
  const [got, setGot] = useState<boolean[]>(Array(10).fill(false));
  const [burst, setBurst] = useState(0);
  const sent = useRef(false);
  const gotRef = useRef(got);
  const stars = got.filter(Boolean).length;
  const done = stars === 10;

  function tap(i: number) {
    if (gotRef.current[i]) return;
    const next = gotRef.current.map((v, j) => v || j === i);
    gotRef.current = next;
    setGot(next); sound.success();
    if (next.every(Boolean)) {
      setBurst((b) => b + 1); sound.fanfare();
      if (!sent.current) { sent.current = true; onComplete?.(CLASSIC_ITEMS.map((s) => s.text)); }
      setTimeout(() => setScene(2), 900);
    }
  }
  async function download() {
    const c = document.createElement("canvas"); c.width = 900; c.height = 1125;
    const x = c.getContext("2d"); if (!x) return;
    const g = x.createLinearGradient(0, 0, 0, 1125);
    g.addColorStop(0, "#ccfbf1"); g.addColorStop(1, "#fef3c7");
    x.fillStyle = g; x.fillRect(0, 0, 900, 1125);
    x.strokeStyle = "#0f766e"; x.lineWidth = 14; x.strokeRect(28, 28, 844, 1069);
    x.textAlign = "center"; x.direction = "rtl";
    const logo = new Image(); logo.src = "/baraem-itkan-logo.png";
    await logo.decode().catch(() => {});
    if (logo.naturalWidth) x.drawImage(logo, 330, 55, 240, 202);
    x.font = "900 100px sans-serif"; x.fillText("🌟", 450, 400);
    x.fillStyle = "#0f766e"; x.font = "900 62px sans-serif"; x.fillText("أَنَا جَاهِزٌ لِلْحَلْقَةِ!", 450, 510);
    x.fillStyle = "#78350f"; x.font = "900 76px sans-serif"; x.fillText(student || "بَطَلُ الْقُرْآنِ", 450, 640);
    x.font = "700 46px sans-serif"; x.fillStyle = "#44403c";
    if (circle) x.fillText(circle, 450, 740);
    if (time) x.fillText(`موعدنا ${time}`, 450, 820);
    x.font = "900 50px sans-serif"; x.fillText("⭐".repeat(10), 450, 940);
    x.fillStyle = "#0f766e"; x.font = "700 40px sans-serif"; x.fillText("منصة براعم إتقان 🌿", 450, 1040);
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png"); a.download = "بطاقة-جاهزية-الحلقة.png"; a.click();
  }

  const btn = { border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 22, padding: "14px 38px" } as const;
  return (
    <div dir="rtl" lang="ar" style={{ position: "relative", overflow: "hidden", borderRadius: 28, padding: "26px 18px 34px", textAlign: "center",
      background: "linear-gradient(180deg,#99f6e4 0%,#ccfbf1 45%,#fef3c7 100%)", boxShadow: "0 18px 44px rgba(15,118,110,.28)" }}>
      <style>{`@keyframes floaty2{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
        @keyframes twinkle2{0%,100%{opacity:.3}50%{opacity:1}}`}</style>
      {done && scene === 2 && <Celebration burst={burst} />}
      <div aria-hidden style={{ position: "absolute", top: 18, insetInlineStart: 20, fontSize: 30, animation: "twinkle2 1.8s infinite" }}>✨</div>
      <div aria-hidden style={{ position: "absolute", top: 60, insetInlineEnd: 24, fontSize: 30, animation: "twinkle2 2.2s infinite" }}>⭐</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/baraem-itkan-logo.png" alt="براعم إتقان" style={{ height: 92, objectFit: "contain", position: "relative" }} />
      <div aria-hidden style={{ display: "flex", gap: 8, justifyContent: "center", margin: "10px 0" }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 16, height: 16, borderRadius: "50%",
          background: scene >= i ? "#0f766e" : "#d6d3d1", border: "2px solid #fff" }} />)}
      </div>

      {scene === 0 && (<>
        <div aria-hidden style={{ fontSize: 84, animation: "floaty2 3s ease-in-out infinite" }}>🕌📖</div>
        <h1 style={{ color: "#115e59", fontSize: "clamp(30px,7vw,46px)", margin: "8px 0 2px" }}>تَذْكِيرٌ بِالْحَلْقَةِ 🔔</h1>
        {circle && <p style={{ fontSize: "clamp(24px,6vw,36px)", fontWeight: 900, color: "#b45309", margin: "4px 0" }}>{circle}</p>}
        {student && <p style={{ fontSize: 24, fontWeight: 900, color: "#0f766e" }}>أَهْلًا وَسَهْلًا بِكَ يَا {student} 🌟</p>}
        {(time || day) && <p style={{ display: "inline-block", background: "#fff", border: "3px solid #14b8a6", borderRadius: 999,
          padding: "8px 24px", fontSize: "clamp(20px,5vw,28px)", fontWeight: 900, color: "#115e59" }}>
          🕑 موعدنا {time}{day ? ` — ${day}` : ""}</p>}
        {lesson && <p style={{ fontSize: 21, fontWeight: 700, color: "#44403c" }}>📚 درسنا: {lesson}</p>}
        <p style={{ fontSize: 22, fontWeight: 800, color: "#44403c" }}>هَيَّا نَسْتَعِدُّ وَنَلْعَبُ مَعًا يَا أَبْطَالُ!</p>
        <button type="button" className="btn" style={btn} onClick={() => { sound.success(); setScene(1); }}>▶ هَيَّا نُجَهِّزُ أَنْفُسَنَا</button>
      </>)}

      {scene === 1 && (<>
        <h1 style={{ color: "#115e59", fontSize: "clamp(28px,7vw,42px)", margin: "6px 0" }}>جَهِّزْ نَفْسَكَ 🎒</h1>
        <p style={{ fontSize: 21, fontWeight: 800, color: "#44403c", margin: "4px 0" }}>اِضْغَطْ كُلَّ شَيْءٍ جَهِّزْتَهُ وَاجْمَعِ النُّجُومَ</p>
        <p style={{ fontSize: 26, margin: "8px 0" }} aria-label={`${stars} من ١٠ نجوم`}>
          {"⭐".repeat(stars)}{"☆".repeat(10 - stars)} <b style={{ color: "#b45309" }}>{stars} من ١٠</b></p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, maxWidth: 560, margin: "14px auto" }}>
          {CLASSIC_ITEMS.map((s, i) => (
            <button key={i} type="button" onClick={() => tap(i)} aria-pressed={got[i]}
              style={{ fontFamily: "inherit", fontSize: 20, fontWeight: 900, cursor: got[i] ? "default" : "pointer",
                padding: "16px 10px", borderRadius: 20, border: `3px solid ${got[i] ? "#f59e0b" : "#14b8a6"}`,
                background: got[i] ? "#fef3c7" : "#fff", color: "#1c1917", transition: "all .25s ease" }}>
              <span style={{ fontSize: 34, display: "block" }}>{s.emoji}</span>{s.text} {got[i] ? "⭐" : ""}
            </button>
          ))}
        </div>
      </>)}

      {scene === 2 && (<>
        <div aria-hidden style={{ fontSize: 84, animation: "floaty2 3s ease-in-out infinite" }}>🏆🌟</div>
        <h1 style={{ color: "#115e59", fontSize: "clamp(28px,7vw,44px)", margin: "8px 0" }}>أَحْسَنْتَ يَا بَطَلُ! 🎉</h1>
        <p style={{ fontSize: 26, margin: "6px 0" }}>{"⭐".repeat(10)}</p>
        {student && <p style={{ fontSize: 28, fontWeight: 900, color: "#b45309" }}>{student}</p>}
        <p style={{ fontSize: 22, fontWeight: 800, color: "#44403c" }}>أَنْتَ جَاهِزٌ لِلْحَلْقَةِ، نَرَاكَ قَرِيبًا بِإِذْنِ اللهِ 🌸</p>
        {(time || circle) && <p style={{ fontSize: 21, fontWeight: 800, color: "#115e59" }}>{circle}{time ? ` — موعدنا ${time}` : ""}</p>}
        <button type="button" className="btn" style={btn} onClick={download}>⬇ تَنْزِيلُ بِطَاقَةِ الْجَاهِزِيَّةِ</button>
      </>)}
    </div>
  );
}
