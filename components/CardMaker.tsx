"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { getTeacher } from "@/lib/session";

type CardKind = "thanks" | "encourage" | "star" | "welcome";

// قوالب فصحى جاهزة قابلة للتعديل؛ {name} يُستبدل باسم الطالب
const TEMPLATES: Record<CardKind, { emoji: string; color: string; bg: string; title: string; text: string }> = {
  thanks: {
    emoji: "💐", color: "#be185d", bg: "#fdf2f8",
    title: "بِطَاقَةُ شُكْرٍ وَتَقْدِيرٍ",
    text: "شُكْرًا لَكَ يَا {name} عَلَى اجْتِهَادِكَ وَحُسْنِ أَدَبِكَ فِي الْحَلْقَةِ.\nبَارَكَ اللهُ فِيكَ وَزَادَكَ مِنْ فَضْلِهِ.",
  },
  encourage: {
    emoji: "🌟", color: "#b45309", bg: "#fffbeb",
    title: "بِطَاقَةُ تَشْجِيعٍ",
    text: "أَحْسَنْتَ يَا {name}، وَاصِلْ بِهَمَّةٍ وَعَزِيمَةٍ.\nأَنْتَ قَادِرٌ بِإِذْنِ اللهِ، وَنَحْنُ فَخُورُونَ بِكَ.",
  },
  star: {
    emoji: "⭐", color: "#0f766e", bg: "#ecfdf5",
    title: "نَجْمُ الْحِفْظِ",
    text: "مُبَارَكٌ يَا {name}، أَنْتَ نَجْمُ الْحِفْظِ فِي حَلْقَتِنَا.\nجَعَلَ اللهُ الْقُرْآنَ نُورًا لِقَلْبِكَ وَدَرْبِكَ.",
  },
  welcome: {
    emoji: "🌸", color: "#7c3aed", bg: "#f5f3ff",
    title: "أَهْلًا وَسَهْلًا",
    text: "أَهْلًا وَسَهْلًا بِكَ يَا {name}، نَوَّرْتَ حَلْقَتَنَا.\nسَعِدْنَا بِانْضِمَامِكَ إِلَيْنَا، وَبَارَكَ اللهُ فِيكَ.",
  },
};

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
    if (!words.length) { lines.push(""); continue; }
    let line = words[0];
    for (const w of words.slice(1)) {
      if (ctx.measureText(line + " " + w).width > maxWidth) { lines.push(line); line = w; }
      else line += " " + w;
    }
    lines.push(line);
  }
  return lines;
}

// صانع بطاقات حقيقي: قالب + اسم + نص قابل للتعديل + صورة اختيارية محلية
// (لا تُرفع لقاعدة البيانات) + شعار براعم إتقان الشفاف + تنزيل/مشاركة PNG.
export default function CardMaker() {
  const { t } = useLang();
  const [kind, setKind] = useState<CardKind>("thanks");
  const [name, setName] = useState("");
  const [text, setText] = useState(TEMPLATES.thanks.text);
  const [from, setFrom] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState(false);
  const [msg, setMsg] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tpl = TEMPLATES[kind];

  useEffect(() => {
    const teacher = getTeacher();
    if (teacher.name) setFrom((f) => f || teacher.name);
  }, []);

  function pick(k: CardKind) {
    setKind(k);
    setText(TEMPLATES[k].text);
  }
  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const reader = new FileReader();
    reader.onerror = () => setPhotoError(true);
    reader.onload = async () => {
      const url = String(reader.result);
      const img = await loadImage(url);
      if (img) { setPhoto(url); setPhotoError(false); }
      else setPhotoError(true);
    };
    reader.readAsDataURL(f);
  }

  const finalText = text.split("{name}").join(name.trim() || "بطلنا");

  async function makeBlob(): Promise<Blob | null> {
    const c = canvasRef.current;
    if (!c) return null;
    const x = c.getContext("2d");
    if (!x) return null;
    const W = 900, H = 1125;
    c.width = W; c.height = H;
    const grad = x.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#fffdf7");
    grad.addColorStop(1, tpl.bg);
    x.fillStyle = grad;
    x.fillRect(0, 0, W, H);
    x.strokeStyle = tpl.color; x.lineWidth = 14; x.strokeRect(24, 24, W - 48, H - 48);
    x.strokeStyle = "#f59e0b"; x.lineWidth = 4; x.strokeRect(48, 48, W - 96, H - 96);
    x.textAlign = "center";
    x.direction = "rtl";

    const logo = await loadImage("/baraem-itkan-logo.png");
    if (logo && logo.naturalWidth > 0) {
      const lw = 270;
      x.drawImage(logo, (W - lw) / 2, 56, lw, (logo.naturalHeight / logo.naturalWidth) * lw);
    }
    x.font = "54px serif";
    x.fillText(tpl.emoji, W / 2, 392);
    x.fillStyle = tpl.color;
    x.font = "900 54px Cairo,sans-serif";
    x.fillText(tpl.title, W / 2, 462);

    const cx = W / 2, cy = 612, r = 104;
    const img = photo ? await loadImage(photo) : null;
    if (img && img.naturalWidth > 0) {
      const d = r * 2;
      const scale = Math.max(d / img.naturalWidth, d / img.naturalHeight);
      const sw = d / scale, sh = d / scale;
      x.save();
      x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.clip();
      x.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, cx - r, cy - r, d, d);
      x.restore();
    } else {
      x.font = "110px serif";
      x.fillText("🌟", cx, cy + 40);
    }
    x.beginPath(); x.arc(cx, cy, r + 6, 0, Math.PI * 2);
    x.strokeStyle = "#f59e0b"; x.lineWidth = 9; x.stroke();
    x.font = "44px serif";
    x.fillText("👑", cx, cy - r - 14);

    x.fillStyle = "#23403d";
    x.font = "900 64px Cairo,sans-serif";
    x.fillText(name.trim() || "بطلنا", W / 2, 806);
    x.fillStyle = "#3f3a2e";
    x.font = "700 36px Cairo,sans-serif";
    wrap(x, finalText, W - 170).slice(0, 5).forEach((line, i) => {
      x.fillText(line, W / 2, 880 + i * 56);
    });
    if (from.trim()) {
      x.fillStyle = tpl.color;
      x.font = "700 34px Cairo,sans-serif";
      x.fillText(`${t("cards.fromTeacher")} ${from.trim()}`, W / 2, 1062);
    }
    return new Promise((res) => c.toBlob((b) => res(b), "image/png"));
  }

  async function download() {
    const blob = await makeBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.download = `بطاقة-${name.trim() || "طالب"}.png`;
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
    const file = new File([blob], `بطاقة-${name.trim() || "طالب"}.png`, { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare && nav.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: tpl.title }); return; } catch { /* ألغت المعلمة */ return; }
    }
    await download();
  }

  const input = {
    width: "100%", fontSize: 18, padding: 12, borderRadius: 14,
    border: "2px solid #14b8a6", fontFamily: "inherit",
  } as const;

  return (
    <div className="note" style={{ marginTop: 24 }}>
      <h2 style={{ marginTop: 0 }}>{t("cards.makerTitle")}</h2>
      <p className="sub">{t("cards.makerSub")}</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {(Object.keys(TEMPLATES) as CardKind[]).map((k) => (
          <button key={k} type="button" onClick={() => pick(k)}
            className="btn"
            style={{
              border: kind === k ? "3px solid #0f766e" : "3px solid transparent",
              cursor: "pointer", fontFamily: "inherit", fontSize: 17,
              background: kind === k ? TEMPLATES[k].color : "#e7e5e4",
              color: kind === k ? "#fff" : "#44403c",
            }}>
            {TEMPLATES[k].emoji} {t("cards.kind." + k)}
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        <input value={name} onChange={(e) => setName(e.target.value)}
          placeholder={t("dash.studentName")} aria-label={t("dash.studentName")} style={input} />
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3}
          dir="rtl" lang="ar" aria-label={t("cards.textLabel")} style={{ ...input, lineHeight: 1.9 }} />
        <p className="sub" style={{ margin: 0, fontSize: 15 }}>{t("cards.nameHint")}</p>
        <input value={from} onChange={(e) => setFrom(e.target.value)}
          placeholder={t("cards.fromPlaceholder")} aria-label={t("cards.fromPlaceholder")} style={input} />
        <label className="btn" style={{ cursor: "pointer", fontSize: 17, justifySelf: "start" }}>
          {t("dash.addStudentPhoto")}
          <input type="file" accept="image/*" onChange={onPhoto}
            style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
        </label>
        {photoError && <p className="sub" style={{ margin: 0, color: "#b91c1c" }}>{t("cards.photoError")}</p>}
      </div>

      {/* معاينة حية */}
      <div style={{
        marginTop: 18, background: tpl.bg, border: `3px solid ${tpl.color}`, borderRadius: 22,
        padding: "18px 16px 22px", textAlign: "center",
      }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/baraem-itkan-logo.png" alt="" style={{ height: 84, objectFit: "contain" }} />
        <div style={{ fontSize: 36 }}>{tpl.emoji}</div>
        <div dir="rtl" lang="ar" style={{ fontWeight: 900, fontSize: 26, color: tpl.color }}>{tpl.title}</div>
        {photo
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={photo} alt="" style={{ width: 130, height: 130, objectFit: "cover", borderRadius: "50%", border: "5px solid #f59e0b", marginTop: 10 }} />
          : <div style={{ fontSize: 64, lineHeight: 1.3 }}>🌟</div>}
        <div style={{ fontWeight: 900, fontSize: 30 }}>{name.trim() || "بطلنا"}</div>
        <p dir="rtl" lang="ar" style={{ fontSize: 19, lineHeight: 2, whiteSpace: "pre-line", margin: "8px 0" }}>{finalText}</p>
        {from.trim() && <div style={{ color: tpl.color, fontWeight: 700 }}>{t("cards.fromTeacher")} {from.trim()}</div>}
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
        <button type="button" className="btn" onClick={download}
          style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 18 }}>
          {t("dash.downloadResultCard")}
        </button>
        <button type="button" className="btn" onClick={share}
          style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 18, background: "#d97706" }}>
          {t("dash.shareResultCard")}
        </button>
      </div>
      {msg && <p className="sub" style={{ marginBottom: 0 }}>{msg}</p>}
      <canvas ref={canvasRef} width={900} height={1125} style={{ display: "none" }} />
    </div>
  );
}
