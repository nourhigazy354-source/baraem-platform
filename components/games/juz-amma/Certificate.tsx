"use client";
import { useRef } from "react";
import { useLang } from "@/components/LanguageProvider";
import { sound } from "@/lib/games/sound";

// شهادة إتمام خريطة كنز جزء عمّ: اسم الطالب + شعار براعم إتقان الشفاف + تنزيل PNG.
export default function Certificate({
  name,
  memorized,
  total,
  onFinish,
}: {
  name: string;
  memorized: number;
  total: number;
  onFinish: () => void;
}) {
  const { t, lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
    grad.addColorStop(0, "#fffbeb");
    grad.addColorStop(1, "#fef3c7");
    x.fillStyle = grad;
    x.fillRect(0, 0, W, H);
    x.strokeStyle = "#0f766e";
    x.lineWidth = 16;
    x.strokeRect(26, 26, W - 52, H - 52);
    x.strokeStyle = "#f59e0b";
    x.lineWidth = 4;
    x.strokeRect(52, 52, W - 104, H - 104);
    x.textAlign = "center";

    const logo = await loadImage("/baraem-itkan-logo.png");
    if (logo && logo.naturalWidth > 0) {
      const lw = 300;
      const lh = (logo.naturalHeight / logo.naturalWidth) * lw;
      x.drawImage(logo, (W - lw) / 2, 80, lw, lh);
    }

    x.fillStyle = "#92400e";
    x.font = "900 64px system-ui, sans-serif";
    x.fillText(t("juz.certTitle"), W / 2, 470);
    x.font = "80px serif";
    x.fillText("👑 🏆 ⭐", W / 2, 580);

    x.fillStyle = "#0f766e";
    x.font = "700 40px system-ui, sans-serif";
    x.fillText(t("juz.certTo"), W / 2, 680);

    x.fillStyle = "#1f2937";
    x.font = "900 76px system-ui, sans-serif";
    x.fillText(name, W / 2, 790);

    x.fillStyle = "#374151";
    // تصغير الخط حتى يتسع السطر داخل الشهادة مهما طال
    const fit = (text: string, y: number, size: number, weight = 600) => {
      let fs = size;
      x.font = `${weight} ${fs}px system-ui, sans-serif`;
      while (x.measureText(text).width > W - 170 && fs > 20) {
        fs -= 2;
        x.font = `${weight} ${fs}px system-ui, sans-serif`;
      }
      x.fillText(text, W / 2, y);
    };
    fit(t("juz.certBody", { total }), 890, 38);
    fit(t("juz.certStars", { n: memorized, total }), 960, 38);

    const date = new Date().toLocaleDateString(
      lang === "ar" ? "ar" : lang === "de" ? "de-DE" : lang === "tr" ? "tr-TR" : "en-GB"
    );
    x.fillStyle = "#6b7280";
    x.font = "600 32px system-ui, sans-serif";
    x.fillText(date, W / 2, 1040);

    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `juz-amma-certificate-${name}.png`;
    a.click();
    sound.success();
  }

  return (
    <div className="note" style={{ textAlign: "center" }}>
      <div style={{ fontSize: 72 }}>🏆👑🎉</div>
      <h2 style={{ color: "#92400e" }}>{t("juz.certTitle")}</h2>
      <p style={{ fontSize: 22 }}>{t("juz.certTo")}</p>
      <p style={{ fontSize: 34, fontWeight: 900 }}>{name}</p>
      <p style={{ fontSize: 20 }}>{t("juz.certBody", { total })}</p>
      <p style={{ fontSize: 20 }}>{"⭐".repeat(5)} {t("juz.certStars", { n: memorized, total })}</p>
      <canvas ref={canvasRef} width={900} height={1125} style={{ display: "none" }} />
      <p style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
        <button
          className="btn"
          style={{ border: 0, cursor: "pointer", fontSize: 20, fontFamily: "inherit" }}
          onClick={() => void download()}
        >
          {t("juz.downloadCert")}
        </button>
        <button
          className="btn"
          style={{ border: 0, cursor: "pointer", fontSize: 20, fontFamily: "inherit", background: "#0f766e" }}
          onClick={onFinish}
        >
          {t("taaruf.finish")}
        </button>
      </p>
    </div>
  );
}
