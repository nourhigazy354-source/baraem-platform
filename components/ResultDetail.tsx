"use client";
import { useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { getSession, refreshSession } from "@/lib/session";
import { isExam, isTaaruf, type AnswerEntry, type ResultRecord } from "@/lib/results";

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const SECTION_KEYS: Record<string, string> = {
  wheel: "dash.secWheel",
  this: "dash.secThis",
  balloons: "dash.secBalloons",
  adab: "dash.secAdab",
  party: "party.resultTitle",
  reminder: "reminders.resultTitle",
  friday: "friday.resultTitle",
  fatha: "dash.secFatha",
  letters: "dash.secLetters",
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

// تفاصيل نتيجة واحدة: إجابات الطالب + تصحيح المعلمة (علامة/ملاحظات/صورة)
// + بطاقة PNG جاهزة للإرسال. الصورة محلية فقط ولا تُرفع لقاعدة البيانات.
export default function ResultDetail({
  result,
  title,
  onUpdated,
}: {
  result: ResultRecord;
  title: string;
  onUpdated: (patch: Partial<ResultRecord>) => void;
}) {
  const { t } = useLang();
  const answers: AnswerEntry[] = Array.isArray(result.answers) ? result.answers : [];
  const [grade, setGrade] = useState(result.grade || "");
  const [note, setNote] = useState(result.teacher_note || "");
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<"" | "saved" | "error">("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const exam = isExam(result.game_slug);
  const taaruf = isTaaruf(result.game_slug);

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

  async function saveCorrection() {
    if (!SB_URL || !SB_KEY) { setMsg("error"); return; }
    setSaving(true);
    setMsg("");
    const patch = {
      grade: grade.trim() || null,
      teacher_note: note.trim() || null,
      corrected_at: new Date().toISOString(),
    };
    async function patchOnce(token: string) {
      return fetch(`${SB_URL}/rest/v1/results?id=eq.${encodeURIComponent(result.id)}`, {
        method: "PATCH",
        headers: {
          apikey: SB_KEY!,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify(patch),
      });
    }
    try {
      let session = getSession();
      if (session?.expires_at && Date.now() / 1000 > session.expires_at - 60)
        session = (await refreshSession(SB_URL, SB_KEY)) || session;
      let r = await patchOnce(session?.access_token || SB_KEY);
      if (r.status === 401 && session?.refresh_token) {
        const renewed = await refreshSession(SB_URL, SB_KEY);
        if (renewed) r = await patchOnce(renewed.access_token);
      }
      const rows = r.ok ? await r.json().catch(() => []) : [];
      // صف فارغ = السياسة منعت التحديث أو الأعمدة غير موجودة بعد
      if (!r.ok || !Array.isArray(rows) || rows.length === 0) throw new Error(String(r.status));
      onUpdated(patch);
      setMsg("saved");
    } catch {
      setMsg("error");
    } finally {
      setSaving(false);
    }
  }

  function answerLine(a: AnswerEntry): string {
    if (a.type === "fatha" || a.type === "letters") return `⭐ ${a.q} — ${a.given}`;
    if (a.type === "friday") return `${a.given === a.correct ? "✅" : "⭐"} ${a.q} — ${a.given}`;
    if (a.type === "reminder") return `✅ ${a.q} — ${a.given}`;
    if (a.type === "party") return `🎉 ${a.q} — ${a.given}`;
    if (a.type === "challenge") return `⭐ ${a.q}`;
    if (a.type === "balloon") return a.given;
    if (a.type === "this-or-that") return `${a.q} ← ${a.given}`;
    if (a.type === "taaruf-wheel") return `${a.q} ${a.given || t("dash.oralAnswer")}`;
    const written = a.type === "written";
    const ok = !written && a.given !== "" && a.given === a.correct;
    const mark = written ? "✍️" : ok ? "✅" : "❌";
    return ok
      ? `${mark} ${a.q} ${a.given}`
      : `${mark} ${a.q} ${t("dash.studentAnswer")} ${a.given || t("dash.noAnswer")} — ${written ? t("dash.modelAnswer") : t("dash.correctAnswer")}: ${a.correct}`;
  }

  async function makeCard(): Promise<Blob | null> {
    const c = canvasRef.current;
    if (!c) return null;
    const x = c.getContext("2d");
    if (!x) return null;
    const W = 900;
    const maxW = W - 140;
    x.font = "700 31px Cairo,sans-serif";
    const noteLines = note.trim() ? wrap(x, note.trim(), maxW) : [];
    x.font = "600 29px Cairo,sans-serif";
    const ansLines = answers.flatMap((a) => wrap(x, answerLine(a), maxW));
    const H = Math.max(1180, 1040 + noteLines.length * 44 + ansLines.length * 42 + 110);
    c.width = W;
    c.height = H;
    const grad = x.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#fffdf7");
    grad.addColorStop(1, "#ccfbf1");
    x.fillStyle = grad;
    x.fillRect(0, 0, W, H);
    x.strokeStyle = "#0f766e";
    x.lineWidth = 14;
    x.strokeRect(24, 24, W - 48, H - 48);
    x.strokeStyle = "#f59e0b";
    x.lineWidth = 4;
    x.strokeRect(48, 48, W - 96, H - 96);
    x.textAlign = "center";
    x.direction = "rtl";

    const logo = await loadImage("/baraem-itkan-logo.png");
    if (logo && logo.naturalWidth > 0) {
      const lw = 270;
      x.drawImage(logo, (W - lw) / 2, 60, lw, (logo.naturalHeight / logo.naturalWidth) * lw);
    }
    x.fillStyle = "#0f766e";
    x.font = "900 50px Cairo,sans-serif";
    x.fillText(exam ? t("dash.cardExam") : taaruf ? t("dash.cardTaaruf") : t("dash.cardGame"), W / 2, 400);
    x.font = "700 38px Cairo,sans-serif";
    x.fillText(title.replace(/^📝\s*/, ""), W / 2, 455);

    const cx = W / 2, cy = 632, r = 112;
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
      x.font = "118px serif";
      x.fillText("🌟", cx, cy + 42);
    }
    x.beginPath(); x.arc(cx, cy, r + 6, 0, Math.PI * 2);
    x.strokeStyle = "#f59e0b"; x.lineWidth = 9; x.stroke();
    x.font = "46px serif";
    x.fillText("👑", cx, cy - r - 14);

    x.fillStyle = "#23403d";
    x.font = "900 62px Cairo,sans-serif";
    x.fillText(result.student_name, W / 2, 832);
    x.fillStyle = "#b45309";
    x.font = "900 52px Cairo,sans-serif";
    const gradeText = grade.trim()
      ? `${t("dash.finalGrade")}: ${grade.trim()}`
      : t("dash.scoreOf", { score: result.total > 0 ? Math.min(result.score, result.total) : result.score, total: result.total });
    x.fillText(gradeText, W / 2, 907);

    let y = 977;
    if (noteLines.length) {
      x.fillStyle = "#0f766e";
      x.font = "900 36px Cairo,sans-serif";
      x.fillText(t("dash.teacherNote"), W / 2, y);
      y += 48;
      x.fillStyle = "#23403d";
      x.font = "700 31px Cairo,sans-serif";
      for (const line of noteLines) { x.fillText(line, W / 2, y); y += 44; }
      y += 14;
    }
    if (ansLines.length) {
      x.fillStyle = "#0f766e";
      x.font = "900 36px Cairo,sans-serif";
      x.fillText(t("dash.answersTitle"), W / 2, y);
      y += 48;
      x.fillStyle = "#23403d";
      x.font = "600 29px Cairo,sans-serif";
      for (const line of ansLines) { x.fillText(line, W / 2, y); y += 42; }
    }
    return new Promise((res) => {
      if (c.toBlob) c.toBlob((b) => res(b), "image/png");
      else res(null);
    });
  }

  async function downloadCard() {
    const blob = await makeCard();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.download = `بطاقة-${result.student_name}.png`;
    a.href = url;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function shareCard() {
    const blob = await makeCard();
    if (!blob) return;
    const file = new File([blob], `بطاقة-${result.student_name}.png`, { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
    if (nav.canShare && nav.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: result.student_name }); return; }
      catch { /* ألغت المعلمة المشاركة */ return; }
    }
    await downloadCard();
  }

  const sections: { key: string; items: AnswerEntry[] }[] = [];
  for (const a of answers) {
    const key = a.section || "";
    const found = sections.find((s) => s.key === key);
    if (found) found.items.push(a);
    else sections.push({ key, items: [a] });
  }

  const inputStyle: React.CSSProperties = {
    width: "100%", fontSize: 18, padding: 12, borderRadius: 12,
    border: "2px solid #14b8a6", fontFamily: "inherit", boxSizing: "border-box",
  };

  return (
    <div style={{ textAlign: "start" }}>
      <p style={{ fontWeight: 900, color: "#0f766e", fontSize: 19 }}>
        {exam ? t("dash.answersOf", { name: result.student_name })
          : taaruf ? t("dash.taarufAnswersOf", { name: result.student_name })
          : t("dash.gameAnswersOf", { name: result.student_name })}
      </p>

      {answers.length === 0 && <p style={{ color: "#6b5b3e", lineHeight: 1.9 }}>{t("dash.noDetails")}</p>}

      {sections.map((sec) => (
        <div key={sec.key || "all"}>
          {sec.key && SECTION_KEYS[sec.key] && (
            <h4 style={{ color: "#b45309", margin: "16px 0 4px", fontSize: 19 }}>{t(SECTION_KEYS[sec.key])}</h4>
          )}
          {sec.items.map((a, i) => {
            const written = a.type === "written";
            const ok = !written && a.type !== "taaruf-wheel" && a.type !== "this-or-that" &&
              a.type !== "balloon" && a.type !== "challenge" && a.given !== "" && a.given === a.correct;
            const graded = a.type === "mcq" || written || (!a.type && a.correct !== "");
            return (
              <div key={i} style={{ borderTop: "1px dashed #f0d9a8", padding: "10px 0", lineHeight: 1.9 }}>
                <div style={{ fontWeight: 700 }} dir="rtl" lang="ar">
                  {a.type === "challenge" ? "⭐" : a.type === "balloon" ? "" : written ? "✍️" : graded ? (ok ? "✅" : "❌") : "🌸"}{" "}
                  {a.type === "balloon" ? a.given : a.q}
                </div>
                {a.type !== "balloon" && a.type !== "challenge" && (
                  <div dir="rtl" lang="ar">
                    {t("dash.studentAnswer")} <b>{a.given || (a.type === "taaruf-wheel" ? t("dash.oralAnswer") : t("dash.noAnswer"))}</b>
                  </div>
                )}
                {graded && (
                  <div style={{ color: "#6b5b3e" }} dir="rtl" lang="ar">
                    {written ? t("dash.modelAnswer") : t("dash.correctAnswer")}: {a.correct}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}

      <div style={{ background: "#fff", border: "2px solid #ecd9ac", borderRadius: 16, padding: 16, marginTop: 18 }}>
        <h4 style={{ margin: "0 0 12px", color: "#0f766e", fontSize: 20 }}>
          {exam ? t("dash.correctTitle") : t("dash.noteTitle")}
        </h4>
        <label style={{ display: "block", fontWeight: 800, marginBottom: 6 }}>{t("dash.finalGrade")}</label>
        <input value={grade} onChange={(e) => setGrade(e.target.value)}
          placeholder={t("dash.gradePlaceholder", { score: result.total > 0 ? Math.min(result.score, result.total) : result.score, total: result.total })}
          style={inputStyle} />
        <label style={{ display: "block", fontWeight: 800, margin: "14px 0 6px" }}>
          {exam ? t("dash.mistakesNote") : t("dash.teacherNote")}
        </label>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3}
          placeholder={t("dash.notePlaceholder")} style={{ ...inputStyle, resize: "vertical" }} />

        <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", marginTop: 16 }}>
          {photo
            ? <img src={photo} alt="" style={{ width: 92, height: 92, objectFit: "cover", borderRadius: "50%", border: "4px solid #f59e0b" }} />
            : <div style={{ fontSize: 56 }}>🌟</div>}
          <label className="btn" style={{ cursor: "pointer", fontFamily: "inherit", position: "relative", overflow: "hidden" }}>
            {photo ? t("taaruf.changePhoto") : t("dash.addStudentPhoto")}
            <input type="file" accept="image/*" onChange={onPhoto}
              style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "pointer" }} />
          </label>
        </div>
        {photoError && <p style={{ color: "#b91c1c", fontWeight: 700 }}>{t("taaruf.photoError")}</p>}

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
          <button className="btn" disabled={saving}
            style={{ border: 0, cursor: saving ? "wait" : "pointer", fontFamily: "inherit", fontSize: 18, opacity: saving ? 0.6 : 1 }}
            onClick={saveCorrection}>
            {saving ? t("dash.savingCorrection") : t("dash.saveCorrection")}
          </button>
          <button className="btn" style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 18, background: "#d97706" }}
            onClick={downloadCard}>
            {t("dash.downloadResultCard")}
          </button>
          <button className="btn" style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 18, background: "#7c3aed" }}
            onClick={shareCard}>
            {t("dash.shareResultCard")}
          </button>
        </div>
        {msg === "saved" && <p style={{ color: "#0f766e", fontWeight: 900 }}>{t("dash.correctionSaved")}</p>}
        {msg === "error" && <p style={{ color: "#b91c1c", fontWeight: 700, lineHeight: 1.9 }}>{t("dash.correctionError")}</p>}
        <canvas ref={canvasRef} width={900} height={1125} style={{ display: "none" }} />
      </div>
    </div>
  );
}
