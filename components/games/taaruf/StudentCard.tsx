"use client";
import { useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { sound } from "@/lib/games/sound";

// البطاقة النهائية: الاسم + الحلقة + صورة الطالب (قصّ متناسب بلا تشويه)
// + شعار براعم إتقان الشفاف + النجوم، وتنزيل PNG.
export default function StudentCard({
  female,
  name,
  stars,
  totalStars,
  onFinish,
}: {
  female: boolean;
  name: string;
  stars: number;
  totalStars: number;
  onFinish: () => void;
}) {
  const { t } = useLang();
  const [circle, setCircle] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState(false);
  const [savedImg, setSavedImg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const accent = female ? "#ec4899" : "#2563eb";
  const bg = female ? "#fdf2f8" : "#eff6ff";

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const reader = new FileReader();
    reader.onerror = () => setPhotoError(true);
    reader.onload = () => {
      const url = String(reader.result);
      const img = new Image();
      img.onload = () => {
        setPhoto(url);
        setPhotoError(false);
        sound.pop();
      };
      img.onerror = () => setPhotoError(true);
      img.src = url;
    };
    reader.readAsDataURL(f);
  }

  function loadImage(src: string): Promise<HTMLImageElement | null> {
    return new Promise((res) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = src;
    });
  }

  async function download() {
    const c = canvasRef.current;
    if (!c) return;
    const x = c.getContext("2d");
    if (!x) return;
    const W = c.width;
    const H = c.height;
    const grad = x.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, female ? "#fdf2f8" : "#eff6ff");
    grad.addColorStop(1, female ? "#fce7f3" : "#dbeafe");
    x.fillStyle = grad;
    x.fillRect(0, 0, W, H);
    x.strokeStyle = accent;
    x.lineWidth = 16;
    x.strokeRect(26, 26, W - 52, H - 52);
    x.strokeStyle = "#f59e0b";
    x.lineWidth = 4;
    x.strokeRect(52, 52, W - 104, H - 104);
    x.textAlign = "center";

    // شعار براعم إتقان الشفاف أعلى البطاقة
    const logo = await loadImage("/baraem-itkan-logo.png");
    if (logo && logo.naturalWidth > 0) {
      const lw = 300;
      const lh = (logo.naturalHeight / logo.naturalWidth) * lw;
      x.drawImage(logo, (W - lw) / 2, 66, lw, lh);
    }

    x.fillStyle = "#0f766e";
    x.font = "900 56px Cairo,sans-serif";
    x.fillText(female ? "🌸 بِطَاقَةُ الطَّالِبَةِ 🌸" : "🧢 بِطَاقَةُ الطَّالِبِ 🧢", W / 2, 430);

    // الصورة دائرية بقصّ متناسب (cover) دون تشويه النسب
    const cx = W / 2;
    const cy = 640;
    const r = 150;
    const img = photo ? await loadImage(photo) : null;
    if (img && img.naturalWidth > 0) {
      const d = r * 2;
      const scale = Math.max(d / img.naturalWidth, d / img.naturalHeight);
      const sw = d / scale;
      const sh = d / scale;
      const sx = (img.naturalWidth - sw) / 2;
      const sy = (img.naturalHeight - sh) / 2;
      x.save();
      x.beginPath();
      x.arc(cx, cy, r, 0, Math.PI * 2);
      x.clip();
      x.drawImage(img, sx, sy, sw, sh, cx - r, cy - r, d, d);
      x.restore();
    } else {
      x.font = "150px serif";
      x.fillText(female ? "👧" : "👦", cx, cy + 55);
    }
    x.beginPath();
    x.arc(cx, cy, r + 6, 0, Math.PI * 2);
    x.strokeStyle = "#f59e0b";
    x.lineWidth = 10;
    x.stroke();
    x.font = "54px serif";
    x.fillText("👑", cx, cy - r - 18);

    x.fillStyle = "#23403d";
    x.font = "900 72px Cairo,sans-serif";
    x.fillText(name, W / 2, 892);
    if (circle.trim()) {
      x.fillStyle = "#0f766e";
      x.font = "700 44px Cairo,sans-serif";
      x.fillText(circle.trim(), W / 2, 954);
    }
    x.font = "44px serif";
    const shown = Math.max(1, Math.round((stars / Math.max(1, totalStars)) * 5));
    x.fillText("⭐".repeat(shown), W / 2, 1014);
    x.fillStyle = "#5f4f33";
    x.font = "700 40px Cairo,sans-serif";
    x.fillText(female ? "أَهْلًا وَسَهْلًا، نَوَّرْتِ حَلْقَتَنَا 🌟" : "أَهْلًا وَسَهْلًا، نَوَّرْتَ حَلْقَتَنَا 🌟", W / 2, 1072);

    const blob = await new Promise<Blob | null>((res) => {
      if (c.toBlob) c.toBlob((b) => res(b), "image/png");
      else res(null);
    });
    const fileName = `بطاقة-${name}.png`;
    if (!blob) {
      // احتياط أخير: صورة معروضة للحفظ بالضغط المطوّل
      setSavedImg(c.toDataURL("image/png"));
      sound.fanfare();
      return;
    }
    // ١) الهاتف أولًا: مشاركة الملف (حفظ في الصور / إرسال واتساب مباشرة)
    const file = new File([blob], fileName, { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare && nav.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: fileName });
        sound.fanfare();
        return;
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return; // ألغت المعلمة بنفسها
        // غير ذلك: نكمل للبديل أسفل
      }
    }
    const url = URL.createObjectURL(blob);
    const isTouch = window.matchMedia?.("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
    if (isTouch) {
      // ٢) هاتف بلا مشاركة ملفات: اعرضي الصورة للحفظ بالضغط المطوّل
      // (رابط a.download لا يحفظ شيئًا في متصفحات الهاتف الداخلية)
      setSavedImg((prev) => {
        if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
        return url;
      });
    } else {
      // ٣) كمبيوتر: التنزيل العادي كما كان
      const a = document.createElement("a");
      a.download = fileName;
      a.href = url;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
    sound.fanfare();
  }

  return (
    <div className="note" style={{ textAlign: "center", background: bg }}>
      <h2>{female ? t("play.cardF") : t("play.cardM")}</h2>
      <p className="sub" style={{ marginTop: 0 }}>{t("taaruf.cardHint")}</p>
      {photo ? (
        <img src={photo} alt="" style={{ width: 180, height: 180, objectFit: "cover", borderRadius: "50%", border: "6px solid #f59e0b" }} />
      ) : (
        <div style={{ fontSize: 90 }}>{female ? "👧" : "👦"}</div>
      )}
      <h2 style={{ fontSize: 36, margin: "8px 0" }}>{name}</h2>
      <p style={{ fontSize: 22 }}>{"⭐".repeat(Math.max(1, Math.round((stars / Math.max(1, totalStars)) * 5)))} ({stars}/{totalStars})</p>
      <p>
        <input
          value={circle}
          onChange={(e) => setCircle(e.target.value)}
          placeholder={t("taaruf.circlePlaceholder")}
          style={{ fontSize: 18, padding: 10, borderRadius: 12, border: "2px solid #14b8a6", textAlign: "center", fontFamily: "inherit", width: "92%", maxWidth: 420 }}
        />
      </p>
      <p>
        <label className="btn" style={{ cursor: "pointer", fontFamily: "inherit", position: "relative", overflow: "hidden" }}>
          {photo ? t("taaruf.changePhoto") : t("play.addPhoto")}
          <input
            type="file"
            accept="image/*"
            onChange={onPhoto}
            style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "pointer" }}
          />
        </label>
      </p>
      {photoError && <p style={{ color: "#b91c1c", fontWeight: 700 }}>{t("taaruf.photoError")}</p>}
      <canvas ref={canvasRef} width={900} height={1125} style={{ display: "none" }} />
      <p style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
        <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 20, fontFamily: "inherit" }} onClick={download}>
          {t("play.downloadCard")}
        </button>
        <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 20, fontFamily: "inherit", background: "#d97706" }} onClick={onFinish}>
          {t("taaruf.finish")}
        </button>
      </p>
      {savedImg && (
        <div style={{ marginTop: 14 }}>
          <p style={{ fontWeight: 900, color: "#0f766e", fontSize: 19 }}>{t("play.saveCardHint")}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={savedImg} alt={name} style={{ width: "100%", maxWidth: 420, borderRadius: 18, border: "3px solid #f59e0b" }} />
        </div>
      )}
    </div>
  );
}
