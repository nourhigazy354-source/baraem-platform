"use client";
import { useRef } from "react";
import { sound } from "@/lib/games/sound";

// شهادة قابلة للتحميل PNG بشعار براعم إتقان الشفاف + زر إنهاء وإرسال النتيجة
export default function CertCard({
  name, title, to, body, emojiLine, stars, total, fileSlug, downloadLabel, finishLabel, onFinish,
}: {
  name: string; title: string; to: string; body: string; emojiLine: string;
  stars: number; total: number; fileSlug: string;
  downloadLabel: string; finishLabel: string; onFinish: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  async function downloadCert() {
    const c = canvasRef.current;
    const x = c?.getContext("2d");
    if (!c || !x) return;
    const W = c.width, H = c.height;
    const grad = x.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#fffbeb"); grad.addColorStop(1, "#fce7f3");
    x.fillStyle = grad; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#0f766e"; x.lineWidth = 16; x.strokeRect(26, 26, W - 52, H - 52);
    x.strokeStyle = "#ec4899"; x.lineWidth = 4; x.strokeRect(52, 52, W - 104, H - 104);
    x.textAlign = "center";
    const logo = await new Promise<HTMLImageElement | null>((res) => {
      const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null);
      img.src = "/baraem-itkan-logo.png";
    });
    if (logo && logo.naturalWidth > 0) {
      const lw = 300, lh = (logo.naturalHeight / logo.naturalWidth) * lw;
      x.drawImage(logo, (W - lw) / 2, 80, lw, lh);
    }
    x.fillStyle = "#92400e"; x.font = "900 58px system-ui, sans-serif";
    x.fillText(title, W / 2, 470);
    x.font = "80px serif"; x.fillText("👑 🏆 ⭐", W / 2, 580);
    x.fillStyle = "#0f766e"; x.font = "700 40px system-ui, sans-serif";
    x.fillText(to, W / 2, 680);
    x.fillStyle = "#1f2937"; x.font = "900 76px system-ui, sans-serif";
    x.fillText(name || "🌸", W / 2, 790);
    x.fillStyle = "#374151"; x.font = "600 38px system-ui, sans-serif";
    x.fillText(body, W / 2, 890);
    x.fillText(`نجومها: ${stars} من ${total} ⭐`, W / 2, 960);
    x.fillStyle = "#6b7280"; x.font = "600 32px system-ui, sans-serif";
    x.fillText(new Date().toLocaleDateString("ar"), W / 2, 1040);
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `${fileSlug}-certificate-${name || "بطلة"}.png`;
    a.click();
    sound.success();
  }

  const bigBtn: React.CSSProperties = { border: 0, cursor: "pointer", fontSize: 24, fontFamily: "inherit", padding: "16px 30px", borderRadius: 999 };
  return (
    <div style={{ background: "#fffbeb", border: "5px dashed #f59e0b", borderRadius: 32, padding: "28px 18px", maxWidth: 540, margin: "18px auto", textAlign: "center" }}>
      <div style={{ fontSize: 72 }}>👑🌸⭐</div>
      <h2 style={{ fontSize: 32, color: "#92400e" }}>{title}</h2>
      <p style={{ fontSize: 24 }}>{to}</p>
      <p style={{ fontSize: 40, fontWeight: 900, color: "#0f766e" }}>{name || "🌸"}</p>
      <p style={{ fontSize: 26 }}>{emojiLine}</p>
      <p style={{ fontSize: 24 }}>{body}</p>
      <p style={{ fontSize: 24 }}>⭐ {stars} / {total}</p>
      <canvas ref={canvasRef} width={900} height={1125} style={{ display: "none" }} />
      <p style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
        <button className="btn" style={bigBtn} onClick={() => void downloadCert()}>{downloadLabel}</button>
        <button className="btn" style={{ ...bigBtn, background: "#0f766e" }} onClick={onFinish}>{finishLabel}</button>
      </p>
    </div>
  );
}
