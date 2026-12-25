"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { getTeacher } from "@/lib/session";
import FridayGame from "@/components/FridayGame";
const BASE = "https://baraem-platform.vercel.app";
export default function Page() {
  const { t } = useLang();
  const [student, setStudent] = useState("");
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => { setEmail(getTeacher().email); }, []);
  const q = new URLSearchParams();
  if (student.trim()) q.set("name", student.trim());
  if (email) q.set("t", email);
  const link = `${BASE}/friday/play${q.toString() ? `?${q}` : ""}`;
  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  }
  return (
    <main className="wrap">
      <h1>{t("sec.friday.t")}</h1><p className="sub">{t("sec.friday.s")}</p>
      <div className="card" style={{ padding: 22, maxWidth: 640, margin: "18px auto", textAlign: "center" }}>
        <label style={{ fontWeight: 900, display: "block", marginBottom: 8 }}>{t("sec.studentNameLabel")}</label>
        <input value={student} onChange={(e) => setStudent(e.target.value)}
          placeholder={t("dash.studentName")} aria-label={t("dash.studentName")}
          style={{ width: "min(380px,100%)", fontSize: 18, padding: 12, borderRadius: 14,
            border: "2px solid #14b8a6", fontFamily: "inherit", textAlign: "center" }} />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginTop: 16 }}>
          <button type="button" className="btn" onClick={copy}
            style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 19, padding: "13px 30px" }}>
            {copied ? t("dash.copied") : t("dash.copy")}</button>
          <a className="btn" style={{ background: "#d97706", fontSize: 19, padding: "13px 30px" }}
            href={`/friday/play${q.toString() ? `?${q}` : ""}`} target="_blank" rel="noreferrer">{t("dash.preview")}</a>
        </div>
        <p className="sub" style={{ fontSize: 15, wordBreak: "break-all" }}>{link}</p>
        <p className="sub" style={{ fontSize: 15 }}>{t("friday.hint")}</p>
      </div>
      <h2 style={{ textAlign: "center" }}>{t("reminders.previewTitle")}</h2>
      <div style={{ maxWidth: 680, margin: "0 auto 40px" }}><FridayGame student={student.trim()} /></div>
    </main>
  );
}
