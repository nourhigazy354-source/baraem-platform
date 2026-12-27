"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";

type Gender = "girls" | "boys" | "both";
type Filter = "all" | "boys" | "girls";

const TEMPLATES: { slug: string; name: string; gender: Gender; color: string }[] = [
  { slug: "smurfette", name: "سنفورة", gender: "girls", color: "#0284c7" },
  { slug: "hello-kitty", name: "هيلو كيتي", gender: "girls", color: "#db2777" },
  { slug: "butterfly", name: "فراشة", gender: "girls", color: "#db2777" },
  { slug: "unicorn", name: "يونيكورن", gender: "girls", color: "#9333ea" },
  { slug: "astronaut", name: "رائد فضاء", gender: "boys", color: "#2563eb" },
  { slug: "lion", name: "أسد", gender: "boys", color: "#d97706" },
  { slug: "bunny", name: "أرنوبة", gender: "girls", color: "#db2777" },
  { slug: "owl", name: "بومة", gender: "both", color: "#92400e" },
  { slug: "panda", name: "باندا", gender: "both", color: "#15803d" },
  { slug: "dinosaur", name: "ديناصور", gender: "boys", color: "#16a34a" },
  { slug: "robot", name: "روبوت", gender: "boys", color: "#0891b2" },
  { slug: "pirate", name: "قرصان", gender: "boys", color: "#b45309" },
  { slug: "football", name: "لاعب كرة", gender: "boys", color: "#15803d" },
  { slug: "tiger", name: "نمر", gender: "boys", color: "#ea580c" },
  { slug: "cat", name: "قطة", gender: "girls", color: "#db2777" },
  { slug: "teddy", name: "دب", gender: "both", color: "#b45309" },
  { slug: "flower-fairy", name: "جنية الورد", gender: "girls", color: "#db2777" },
  { slug: "cupcake", name: "كب كيك", gender: "girls", color: "#db2777" },
  { slug: "superhero", name: "بطل خارق", gender: "boys", color: "#dc2626" },
  { slug: "race-car", name: "سيارة سباق", gender: "boys", color: "#dc2626" },
  { slug: "mermaid", name: "حورية بحر", gender: "girls", color: "#0891b2" },
  { slug: "princess", name: "أميرة", gender: "girls", color: "#db2777" },
];

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
function todayAr() {
  const d = new Date();
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = src;
  });
}
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of String(text).split("\n")) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    let line = words[0];
    for (const w of words.slice(1)) {
      if (ctx.measureText(line + " " + w).width > maxWidth) { lines.push(line); line = w; }
      else line += " " + w;
    }
    lines.push(line);
  }
  return lines;
}

// بطاقات تقرير الطلاب: قوالب فارغة بشخصيات كرتونية، المعلمة تختار البطاقة
// وتكتب اسم الحلقة واسم الطالب والتقرير، ثم تحمّلها أو تشاركها صورة جاهزة.
export default function ReportCards() {
  const { t } = useLang();
  const [filter, setFilter] = useState<Filter>("all");
  const [slug, setSlug] = useState("butterfly");
  const [circle, setCircle] = useState("");
  const [student, setStudent] = useState("");
  const [date, setDate] = useState(todayAr);
  const [report, setReport] = useState("");
  const [praise, setPraise] = useState("");
  const [msg, setMsg] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tpl = TEMPLATES.find((x) => x.slug === slug) || TEMPLATES[0];
  const shown = TEMPLATES.filter((x) => filter === "all" || x.gender === filter || x.gender === "both");

  const draw = useCallback(async () => {
    const c = canvasRef.current;
    if (!c) return;
    const x = c.getContext("2d");
    if (!x) return;
    const W = 1080, H = 1350;
    c.width = W; c.height = H;
    const bg = await loadImage(`/report-cards/${tpl.slug}.jpg`);
    if (bg && bg.naturalWidth > 0) x.drawImage(bg, 0, 0, W, H);
    else { x.fillStyle = "#fdf2f8"; x.fillRect(0, 0, W, H); }

    // شعار إتقان الشفاف صغيراً في الزاوية
    const logo = await loadImage("/itkan-logo.png");
    if (logo && logo.naturalWidth > 0) {
      const lw = 150;
      x.drawImage(logo, W - lw - 28, 22, lw, (logo.naturalHeight / logo.naturalWidth) * lw);
    }

    x.textAlign = "center";
    x.direction = "rtl";
    const font = (w: number, s: number) => `${w} ${s}px Cairo,Tajawal,sans-serif`;

    // قياس المحتوى أولاً: المربع على قدّ النص وينتهي فوق الشخصية بكثير
    let reportSize = 42;
    x.font = font(700, reportSize);
    let reportLines = wrap(x, report.trim(), 730);
    while (reportLines.length > 6 && reportSize > 30) {
      reportSize -= 3;
      x.font = font(700, reportSize);
      reportLines = wrap(x, report.trim(), 730);
    }
    const lineH = Math.round(reportSize * 1.62);
    const praiseLines = praise.trim() ? wrap(x, praise.trim(), 730) : [];
    const contentH =
      34 +            // حشوة علوية
      92 +            // تقرير اليوم
      (circle.trim() ? 68 : 0) +
      (date.trim() ? 70 : 0) +
      118 +           // اسم الطالب
      reportLines.length * lineH +
      (praiseLines.length ? 16 + praiseLines.length * 56 : 0) +
      44;             // حشوة سفلية
    const top = 105;
    const bottom = Math.min(top + contentH, 875); // لا يغطي الشخصية أسفل البطاقة
    const left = 140, right = W - 140, r = 55;
    x.beginPath();
    x.moveTo(left + r, top);
    x.lineTo(right - r, top); x.arcTo(right, top, right, top + r, r);
    x.lineTo(right, bottom - r); x.arcTo(right, bottom, right - r, bottom, r);
    x.lineTo(left + r, bottom); x.arcTo(left, bottom, left, bottom - r, r);
    x.lineTo(left, top + r); x.arcTo(left, top, left + r, top, r);
    x.closePath();
    x.fillStyle = "rgba(255,255,255,0.9)";
    x.fill();
    x.strokeStyle = "#db2777"; x.lineWidth = 4; x.stroke();

    let y = top + 34;
    const center = (text: string, f: string, color: string, dy: number) => {
      x.font = f; x.fillStyle = color;
      // تصغير تلقائي للسطر الطويل حتى يدخل المربع
      let size = parseInt(f.match(/(\d+)px/)?.[1] || "40", 10);
      while (x.measureText(text).width > 730 && size > 24) {
        size -= 2;
        x.font = f.replace(/\d+px/, `${size}px`);
      }
      x.fillText(text, W / 2, y + size * 0.82);
      y += dy;
    };
    center("تقرير اليوم", font(900, 56), "#be185d", 92);
    if (circle.trim()) center(circle.trim(), font(700, 40), "#7c3aed", 68);
    if (date.trim()) center(date.trim(), font(700, 33), "#db2777", 70);
    center(student.trim() || "اسم الطالب", font(900, 74), tpl.color, 118);
    x.fillStyle = "#374151";
    for (const line of reportLines) center(line, font(700, reportSize), "#374151", lineH);
    if (praiseLines.length) {
      y += 16;
      for (const line of praiseLines) center(line, font(700, 36), "#d97706", 56);
    }
  }, [tpl, circle, student, date, report, praise]);

  useEffect(() => { draw(); }, [draw]);
  useEffect(() => {
    let live = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => { if (live) draw(); });
    }
    return () => { live = false; };
  }, [draw]);

  async function makeBlob(): Promise<Blob | null> {
    await draw();
    const c = canvasRef.current;
    if (!c) return null;
    return new Promise((res) => c.toBlob((b) => res(b), "image/png"));
  }
  async function download() {
    const blob = await makeBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.download = `تقرير-${student.trim() || "طالب"}.png`;
    a.href = url;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    setMsg(t("cards.downloaded"));
  }
  async function share() {
    const blob = await makeBlob();
    if (!blob) return;
    const file = new File([blob], `تقرير-${student.trim() || "طالب"}.png`, { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare && nav.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "تقرير اليوم" }); return; }
      catch { return; }
    }
    await download();
    setMsg(t("report.shareFallback"));
  }

  const input = {
    width: "100%", fontSize: 18, padding: 12, borderRadius: 14,
    border: "2px solid #f472b6", fontFamily: "inherit",
  } as const;
  const tabBtn = (active: boolean) => ({
    border: active ? "3px solid #be185d" : "3px solid transparent",
    cursor: "pointer", fontFamily: "inherit", fontSize: 17,
    background: active ? "#db2777" : "#e7e5e4", color: active ? "#fff" : "#44403c",
  } as const);

  return (
    <div className="note" style={{ marginTop: 24 }}>
      <h2 style={{ marginTop: 0 }}>{t("report.title")}</h2>
      <p className="sub">{t("report.sub")}</p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        <button type="button" className="btn" style={tabBtn(filter === "all")} onClick={() => setFilter("all")}>{t("report.all")}</button>
        <button type="button" className="btn" style={tabBtn(filter === "boys")} onClick={() => setFilter("boys")}>{t("report.boys")}</button>
        <button type="button" className="btn" style={tabBtn(filter === "girls")} onClick={() => setFilter("girls")}>{t("report.girls")}</button>
      </div>

      <div style={{
        display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(104px,1fr))",
        gap: 10, marginBottom: 18,
      }}>
        {shown.map((x) => (
          <button key={x.slug} type="button" onClick={() => setSlug(x.slug)}
            aria-pressed={slug === x.slug}
            style={{
              padding: 4, borderRadius: 16, cursor: "pointer", fontFamily: "inherit",
              background: "#fff",
              border: slug === x.slug ? "4px solid #db2777" : "2px solid #e7e5e4",
            }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/report-cards/${x.slug}.jpg`} alt={x.name} loading="lazy"
              style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover", borderRadius: 12, display: "block" }} />
            <span dir="rtl" lang="ar" style={{ display: "block", fontWeight: 800, fontSize: 15, padding: "4px 0 2px" }}>{x.name}</span>
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gap: 12 }}>
        <input value={circle} onChange={(e) => setCircle(e.target.value)} dir="rtl" lang="ar"
          placeholder={t("report.circle")} aria-label={t("report.circle")} style={input} />
        <input value={student} onChange={(e) => setStudent(e.target.value)} dir="rtl" lang="ar"
          placeholder={t("report.student")} aria-label={t("report.student")} style={input} />
        <input value={date} onChange={(e) => setDate(e.target.value)} dir="rtl" lang="ar"
          placeholder={t("report.date")} aria-label={t("report.date")} style={input} />
        <textarea value={report} onChange={(e) => setReport(e.target.value)} rows={4} dir="rtl" lang="ar"
          placeholder={t("report.report")} aria-label={t("report.report")}
          style={{ ...input, lineHeight: 1.9 }} />
        <input value={praise} onChange={(e) => setPraise(e.target.value)} dir="rtl" lang="ar"
          placeholder={t("report.praise")} aria-label={t("report.praise")} style={input} />
      </div>

      <div style={{ textAlign: "center", marginTop: 18 }}>
        <canvas ref={canvasRef} width={1080} height={1350}
          style={{ width: "min(420px,100%)", height: "auto", borderRadius: 18, boxShadow: "0 8px 28px rgba(0,0,0,0.16)" }} />
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16, justifyContent: "center" }}>
        <button type="button" className="btn" onClick={download}
          style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 18, background: "#db2777" }}>
          {t("dash.downloadResultCard")}
        </button>
        <button type="button" className="btn" onClick={share}
          style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 18, background: "#d97706" }}>
          {t("dash.shareResultCard")}
        </button>
      </div>
      {msg && <p className="sub" style={{ marginBottom: 0, textAlign: "center" }}>{msg}</p>}
    </div>
  );
}
