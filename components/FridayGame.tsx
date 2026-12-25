"use client";
import { useRef, useState } from "react";
import Celebration from "@/components/games/Celebration";
import { sound } from "@/lib/games/sound";

// أنشطة يوم الجمعة: عدّاد صلاة على النبي، أضئ السنن، اختيار، صح/خطأ، ترتيب، مطابقة.
const SUNNAH = [
  { emoji: "🤲", text: "أُصَلِّي عَلَى النَّبِيِّ ﷺ" },
  { emoji: "📖", text: "أَقْرَأُ سُورَةَ الْكَهْفِ" },
  { emoji: "🕌", text: "أَذْهَبُ إِلَى الْمَسْجِدِ" },
  { emoji: "🚿", text: "أَغْتَسِلُ وَأَتَنَظَّفُ" },
  { emoji: "👕", text: "أَلْبَسُ أَحْسَنَ الثِّيَابِ وَأَتَطَيَّبُ" },
  { emoji: "✂️", text: "أَقُصُّ أَظْفَارِي" },
];
const MCQ = { q: "مَا السُّورَةُ الَّتِي نَقْرَؤُهَا يَوْمَ الْجُمُعَةِ؟", choices: ["سُورَةُ الْكَهْفِ", "سُورَةُ الْفِيلِ", "سُورَةُ النَّاسِ"], answer: 0 };
const TF = [
  { q: "نُكْثِرُ مِنَ الصَّلَاةِ عَلَى النَّبِيِّ ﷺ يَوْمَ الْجُمُعَةِ", answer: true },
  { q: "نَلْبَسُ أَحْسَنَ الثِّيَابِ يَوْمَ الْجُمُعَةِ", answer: true },
  { q: "لَا نَذْهَبُ إِلَى الْمَسْجِدِ يَوْمَ الْجُمُعَةِ", answer: false },
];
const ORDER = ["أَغْتَسِلُ 🚿", "أَلْبَسُ أَحْسَنَ الثِّيَابِ 👕", "أَذْهَبُ إِلَى الْمَسْجِدِ 🕌", "أُصَلِّي الْجُمُعَةَ 🤲"];
const MATCH = [
  { a: "سُورَةُ الْكَهْفِ", b: "📖", choices: ["📖", "🕌", "🚿"] },
  { a: "الْمَسْجِدُ", b: "🕌", choices: ["👕", "🕌", "✂️"] },
  { a: "الطِّيبُ", b: "🌸", choices: ["🌸", "📖", "🕌"] },
];
export const FRIDAY_TOTAL = 1 + SUNNAH.length + 1 + TF.length + 1 + MATCH.length; // 15

export default function FridayGame({ student, onComplete }: {
  student: string; onComplete?: (score: number, total: number, answers: { q: string; given: string; correct: string }[]) => void;
}) {
  const [salawat, setSalawat] = useState(0);
  const [lit, setLit] = useState<boolean[]>(Array(SUNNAH.length).fill(false));
  const [mcq, setMcq] = useState<number | null>(null);
  const [tf, setTf] = useState<(boolean | null)[]>(Array(TF.length).fill(null));
  const [order, setOrder] = useState<string[]>([]);
  const [match, setMatch] = useState<(string | null)[]>(Array(MATCH.length).fill(null));
  const [burst, setBurst] = useState(0);
  const sent = useRef(false);
  const litRef = useRef(lit);

  const salDone = salawat >= 10;
  const litCount = lit.filter(Boolean).length;
  const orderDone = order.length === ORDER.length;
  const orderOk = orderDone && order.every((v, i) => v === ORDER[i]);
  const score = (salDone ? 1 : 0) + litCount + (mcq === MCQ.answer ? 1 : 0)
    + tf.filter((v, i) => v === TF[i].answer).length + (orderOk ? 1 : 0)
    + match.filter((v, i) => v === MATCH[i].b).length;
  const allAnswered = salDone && litCount === SUNNAH.length && mcq !== null
    && tf.every((v) => v !== null) && orderDone && match.every((v) => v !== null);

  function maybeFinish(next: Partial<{ sal: number; lit: boolean[]; mcq: number | null; tf: (boolean | null)[]; order: string[]; match: (string | null)[] }>) {
    const s = next.sal ?? salawat, l = next.lit ?? lit, m = next.mcq !== undefined ? next.mcq : mcq;
    const t = next.tf ?? tf, o = next.order ?? order, mt = next.match ?? match;
    const done = s >= 10 && l.every(Boolean) && m !== null && t.every((v) => v !== null)
      && o.length === ORDER.length && mt.every((v) => v !== null);
    if (!done || sent.current) return;
    sent.current = true;
    const sc = 1 + SUNNAH.length + (m === MCQ.answer ? 1 : 0)
      + t.filter((v, i) => v === TF[i].answer).length
      + (o.every((v, i) => v === ORDER[i]) ? 1 : 0)
      + mt.filter((v, i) => v === MATCH[i].b).length;
    setBurst((b) => b + 1); sound.fanfare();
    onComplete?.(sc, FRIDAY_TOTAL, [
      { q: "عدّاد الصلاة على النبي ﷺ", given: `${Math.min(s, 10)} من ١٠`, correct: "١٠ من ١٠" },
      ...SUNNAH.map((x) => ({ q: x.text, given: "أضأتها ✅", correct: "أضأتها ✅" })),
      { q: MCQ.q, given: m !== null ? MCQ.choices[m] : "", correct: MCQ.choices[MCQ.answer] },
      ...TF.map((x, i) => ({ q: x.q, given: t[i] ? "صح" : "خطأ", correct: x.answer ? "صح" : "خطأ" })),
      { q: "ترتيب الاستعداد للجمعة", given: o.join(" ← "), correct: ORDER.join(" ← ") },
      ...MATCH.map((x, i) => ({ q: `مطابقة: ${x.a}`, given: mt[i] || "", correct: x.b })),
    ]);
  }

  const card = { background: "#fff", border: "3px solid #a7f3d0", borderRadius: 24, padding: "20px 16px", margin: "18px 0" } as const;
  const chip = (active: boolean, good?: boolean) => ({
    fontFamily: "inherit", fontSize: 20, fontWeight: 900, cursor: "pointer", padding: "12px 20px", borderRadius: 999,
    border: `3px solid ${active ? (good === false ? "#ef4444" : "#22c55e") : "#d6d3d1"}`,
    background: active ? (good === false ? "#fee2e2" : "#dcfce7") : "#fff", color: "#1c1917",
  } as const);

  return (
    <div dir="rtl" lang="ar" style={{ position: "relative", overflow: "hidden", borderRadius: 28, padding: "26px 18px 34px", textAlign: "center",
      background: "linear-gradient(180deg,#a7f3d0 0%,#ecfdf5 45%,#fef9c3 100%)", boxShadow: "0 18px 44px rgba(5,150,105,.28)" }}>
      <style>{`@keyframes floaty3{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}`}</style>
      {allAnswered && <Celebration burst={burst} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/baraem-itkan-logo.png" alt="براعم إتقان" style={{ height: 92, objectFit: "contain" }} />
      <div aria-hidden style={{ fontSize: 72, animation: "floaty3 3s ease-in-out infinite" }}>🕌🌙</div>
      <h1 style={{ color: "#065f46", fontSize: "clamp(30px,7vw,46px)", margin: "6px 0" }}>أَنْشِطَةُ يَوْمِ الْجُمُعَةِ 🌿</h1>
      {student && <p style={{ fontSize: 24, fontWeight: 900, color: "#b45309" }}>أَهْلًا يَا {student} 🌟</p>}
      <p style={{ fontSize: 22, fontWeight: 900, color: "#065f46" }}>نجومك: {score} من {FRIDAY_TOTAL} ⭐</p>

      <section style={card}>
        <h2 style={{ color: "#065f46" }}>🤲 عَدَّادُ الصَّلَاةِ عَلَى النَّبِيِّ ﷺ</h2>
        <p style={{ fontSize: 21, fontWeight: 800 }}>اِضْغَطْ وَقُلْ: اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ</p>
        <button type="button" aria-label="صلِّ على النبي"
          onClick={() => { const n = Math.min(salawat + 1, 10); setSalawat(n); sound.success(); maybeFinish({ sal: n }); }}
          style={{ fontFamily: "inherit", width: 150, height: 150, borderRadius: "50%", border: "6px solid #f59e0b",
            background: salDone ? "#fef3c7" : "#fff", fontSize: 52, fontWeight: 900, cursor: "pointer", color: "#b45309" }}>
          {salawat}<span style={{ fontSize: 22, display: "block" }}>من ١٠ 🤲</span>
        </button>
        <p style={{ fontSize: 26, margin: "10px 0 0" }}>{"⭐".repeat(Math.min(salawat, 10))}</p>
      </section>

      <section style={card}>
        <h2 style={{ color: "#065f46" }}>💡 أَضِئْ سُنَنَ الْجُمُعَةِ</h2>
        <div style={{ display: "grid", gap: 12, maxWidth: 480, margin: "0 auto" }}>
          {SUNNAH.map((s, i) => (
            <button key={i} type="button" aria-pressed={lit[i]}
              onClick={() => { if (litRef.current[i]) return; const n = litRef.current.map((v, j) => v || j === i); litRef.current = n; setLit(n); sound.success(); maybeFinish({ lit: n }); }}
              style={{ fontFamily: "inherit", fontSize: 22, fontWeight: 900, cursor: lit[i] ? "default" : "pointer",
                padding: "14px 18px", borderRadius: 20, textAlign: "start", color: "#1c1917",
                border: `3px solid ${lit[i] ? "#22c55e" : "#6ee7b7"}`, background: lit[i] ? "#dcfce7" : "#fff" }}>
              {s.emoji} {s.text} <span style={{ float: "left" }}>{lit[i] ? "💡" : "⬜"}</span>
            </button>
          ))}
        </div>
      </section>

      <section style={card}>
        <h2 style={{ color: "#065f46" }}>❓ اِخْتَرِ الْإِجَابَةَ الصَّحِيحَةَ</h2>
        <p style={{ fontSize: 23, fontWeight: 900 }}>{MCQ.q}</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          {MCQ.choices.map((c, i) => (
            <button key={i} type="button" style={chip(mcq === i, i === MCQ.answer)}
              onClick={() => { setMcq(i); sound.success(); maybeFinish({ mcq: i }); }}>{c}</button>
          ))}
        </div>
        {mcq !== null && <p style={{ fontWeight: 900, fontSize: 20 }}>{mcq === MCQ.answer ? "أَحْسَنْتَ! 🎉" : "حَاوِلْ مَرَّةً أُخْرَى 🌸"}</p>}
      </section>

      <section style={card}>
        <h2 style={{ color: "#065f46" }}>✅ صَحٌّ أَمْ خَطَأٌ؟</h2>
        {TF.map((x, i) => (
          <div key={i} style={{ margin: "16px 0" }}>
            <p style={{ fontSize: 22, fontWeight: 900, margin: "6px 0" }}>{x.q}</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              {([true, false] as const).map((v) => (
                <button key={String(v)} type="button" style={chip(tf[i] === v, v === x.answer)}
                  onClick={() => { const n = tf.map((a, j) => j === i ? v : a); setTf(n); sound.success(); maybeFinish({ tf: n }); }}>
                  {v ? "✅ صَحٌّ" : "❌ خَطَأٌ"}</button>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section style={card}>
        <h2 style={{ color: "#065f46" }}>🔢 رَتِّبِ الِاسْتِعْدَادَ لِلْجُمُعَةِ</h2>
        <p style={{ fontSize: 20, fontWeight: 800 }}>اِضْغَطِ الْخُطُوَاتِ بِالتَّرْتِيبِ الصَّحِيحِ</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          {[...ORDER].reverse().map((s) => (
            <button key={s} type="button" disabled={order.includes(s)} style={{ ...chip(order.includes(s)), opacity: order.includes(s) ? .45 : 1 }}
              onClick={() => { const n = [...order, s]; setOrder(n); sound.success(); maybeFinish({ order: n }); }}>{s}</button>
          ))}
        </div>
        {order.length > 0 && <p style={{ fontSize: 20, fontWeight: 900 }}>{order.join(" ← ")}</p>}
        {orderDone && <p style={{ fontWeight: 900, fontSize: 20 }}>{orderOk ? "تَرْتِيبٌ صَحِيحٌ! 🎉" : "لَا بَأْسَ، هَذَا هُوَ التَّرْتِيبُ الصَّحِيحُ فِي الْأَسْفَلِ 🌸"}</p>}
        {orderDone && !orderOk && <p style={{ fontSize: 19 }}>{ORDER.join(" ← ")}</p>}
        {order.length > 0 && !orderDone && (
          <button type="button" style={chip(false)} onClick={() => setOrder([])}>↩ ابْدَأِ التَّرْتِيبَ مِنْ جَدِيدٍ</button>)}
      </section>

      <section style={card}>
        <h2 style={{ color: "#065f46" }}>🧩 طَابِقِ الصُّورَةَ</h2>
        {MATCH.map((x, i) => (
          <div key={i} style={{ margin: "16px 0" }}>
            <p style={{ fontSize: 23, fontWeight: 900, margin: "6px 0" }}>{x.a}</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              {x.choices.map((c) => (
                <button key={c} type="button" style={{ ...chip(match[i] === c, c === x.b), fontSize: 34 }}
                  onClick={() => { const n = match.map((a, j) => j === i ? c : a); setMatch(n); sound.success(); maybeFinish({ match: n }); }}>{c}</button>
              ))}
            </div>
          </div>
        ))}
      </section>

      {allAnswered && (
        <section style={{ ...card, border: "4px solid #f59e0b" }}>
          <div style={{ fontSize: 60 }}>🏆🕌🌟</div>
          <h2 style={{ color: "#065f46", fontSize: 32, margin: "6px 0" }}>أَحْسَنْتَ يَا بَطَلَ الْجُمُعَةِ!</h2>
          <p style={{ fontSize: 24, fontWeight: 900 }}>نتيجتك: {score} من {FRIDAY_TOTAL} ⭐</p>
          <p style={{ fontSize: 20 }}>جُمُعَةٌ مُبَارَكَةٌ عَلَيْكَ وَعَلَى أَهْلِكَ 🌸</p>
        </section>
      )}
    </div>
  );
}
