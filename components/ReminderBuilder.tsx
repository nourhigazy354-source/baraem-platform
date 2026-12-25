"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { getTeacher } from "@/lib/session";
import ReminderCard from "./ReminderCard";
import ClassicReminder from "./ClassicReminder";

const BASE = "https://baraem-platform.vercel.app";
const input = { width: "100%", fontSize: 18, padding: 12, borderRadius: 14,
  border: "2px solid #14b8a6", fontFamily: "inherit" } as const;

// قسم تذكير للحلقات: تصميمان عامان، المعلمة تكتب حلقتها وموعدها
// وتولّد رابط طالب شخصياً، ونتيجة الاستعداد تصل لوحتها.
export default function ReminderBuilder() {
  const { t } = useLang();
  const [design, setDesign] = useState<"crown" | "classic">("crown");
  const [circle, setCircle] = useState("");
  const [time, setTime] = useState("");
  const [day, setDay] = useState("");
  const [lesson, setLesson] = useState("");
  const [student, setStudent] = useState("");
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => { setEmail(getTeacher().email); }, []);

  const q = new URLSearchParams();
  if (student.trim()) q.set("name", student.trim());
  if (email) q.set("t", email);
  q.set("design", design);
  if (circle.trim()) q.set("circle", circle.trim());
  if (time.trim()) q.set("time", time.trim());
  if (day.trim()) q.set("day", day.trim());
  if (lesson.trim()) q.set("lesson", lesson.trim());
  const link = `${BASE}/reminder/view?${q.toString()}`;

  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  }
  const field = (label: string, value: string, set: (v: string) => void, ph: string) => (
    <label style={{ display: "block", textAlign: "start", fontWeight: 900 }}>
      {label}
      <input value={value} onChange={(e) => set(e.target.value)} placeholder={ph} aria-label={label}
        style={{ ...input, marginTop: 6 }} />
    </label>
  );

  return (
    <section>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", margin: "18px 0" }}>
        {([["crown", t("reminders.designCrown")], ["classic", t("reminders.designClassic")]] as const).map(([d, label]) => (
          <button key={d} type="button" onClick={() => setDesign(d)} aria-pressed={design === d}
            style={{ fontFamily: "inherit", fontSize: 19, fontWeight: 900, cursor: "pointer", padding: "13px 26px",
              borderRadius: 999, border: `3px solid ${design === d ? "#d97706" : "#d6d3d1"}`,
              background: design === d ? "#fef3c7" : "#fff", color: "#1c1917" }}>{label}</button>
        ))}
      </div>
      <div className="card" style={{ padding: 22, display: "grid", gap: 16, maxWidth: 640, margin: "0 auto" }}>
        {field(t("reminders.circle"), circle, setCircle, t("reminders.circlePh"))}
        {field(t("reminders.time"), time, setTime, t("reminders.timePh"))}
        {field(t("reminders.day"), day, setDay, t("reminders.dayPh"))}
        {field(t("reminders.lesson"), lesson, setLesson, t("reminders.lessonPh"))}
        {field(t("dash.studentName"), student, setStudent, t("dash.studentName"))}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <button type="button" className="btn" onClick={copy}
            style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 19, padding: "13px 30px" }}>
            {copied ? t("dash.copied") : t("dash.copy")}</button>
          <a className="btn" style={{ background: "#d97706", fontSize: 19, padding: "13px 30px" }}
            href={`/reminder/view?${q.toString()}`} target="_blank" rel="noreferrer">{t("dash.preview")}</a>
        </div>
        <p className="sub" style={{ fontSize: 15, margin: 0, wordBreak: "break-all" }}>{link}</p>
        <p className="sub" style={{ fontSize: 15, margin: 0 }}>{t("reminders.hint")}</p>
      </div>
      <h2 style={{ textAlign: "center" }}>{t("reminders.previewTitle")}</h2>
      <div style={{ maxWidth: 640, margin: "0 auto 40px" }}>
        {design === "crown"
          ? <ReminderCard circle={circle.trim()} time={time.trim()} day={day.trim()} lesson={lesson.trim()} student={student.trim()} />
          : <ClassicReminder circle={circle.trim()} time={time.trim()} day={day.trim()} lesson={lesson.trim()} student={student.trim()} />}
      </div>
    </section>
  );
}
