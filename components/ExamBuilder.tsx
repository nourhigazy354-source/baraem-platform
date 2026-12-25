"use client";
import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { getTeacher } from "@/lib/session";
import {
  deleteOwnItem, encodePayload, listOwnItems, saveTeacherItem,
  type CustomExam, type CustomQuestion, type TeacherItem,
} from "@/lib/teacher-items";

const BASE = "https://baraem-platform.vercel.app";
const EMOJIS = ["📝", "📖", "🌙", "⭐", "💧", "🔤", "🕌", "🌸"];

const input = {
  width: "100%", fontSize: 18, padding: 12, borderRadius: 14,
  border: "2px solid #14b8a6", fontFamily: "inherit",
} as const;

const blankMcq = (): CustomQuestion => ({ q: "", type: "mcq", choices: ["", "", ""], answer: 0 });
const blankWritten = (): CustomQuestion => ({ q: "", type: "written", model: "" });

// منشئ امتحانات حقيقي: أسئلة اختيار/مكتوب بإجابات نموذجية تُحفظ للمعلمة،
// ورابط طالب شخصي يجيب وتصل إجاباته للوحة للتصحيح كالامتحانات الجاهزة.
export default function ExamBuilder() {
  const { t } = useLang();
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("📝");
  const [student, setStudent] = useState("");
  const [qs, setQs] = useState<CustomQuestion[]>([blankMcq(), blankWritten()]);
  const [saved, setSaved] = useState<TeacherItem<CustomExam>[]>([]);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "fallback" | "error">("idle");
  const [errorText, setErrorText] = useState("");

  const load = useCallback(async () => {
    try { setSaved(await listOwnItems<CustomExam>("exam")); } catch { /* الجدول غير مشغّل بعد */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  function studentLink(payload: CustomExam, id?: string): string {
    const q = new URLSearchParams();
    if (student.trim()) q.set("name", student.trim());
    const email = getTeacher().email;
    if (email) q.set("t", email);
    if (id) q.set("id", id);
    else q.set("d", encodePayload(payload));
    return `${BASE}/exam/custom?${q}`;
  }

  function validate(): string {
    if (!title.trim()) return t("examBuilder.errTitle");
    if (!qs.length) return t("examBuilder.errNoQuestions");
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i];
      if (!q.q.trim()) return t("examBuilder.errQuestion", { n: i + 1 });
      if (q.type === "mcq") {
        const choices = (q.choices || []).map((c) => c.trim()).filter(Boolean);
        if (choices.length < 2) return t("examBuilder.errChoices", { n: i + 1 });
        if (q.answer === undefined || !(q.choices || [])[q.answer]?.trim())
          return t("examBuilder.errAnswer", { n: i + 1 });
      }
    }
    return "";
  }

  async function save() {
    const err = validate();
    if (err) { setState("error"); setErrorText(err); return; }
    const payload: CustomExam = {
      title: title.trim(),
      emoji,
      qs: qs.map((q) => q.type === "mcq"
        ? { q: q.q.trim(), type: "mcq", choices: (q.choices || []).map((c) => c.trim()), answer: q.answer ?? 0 }
        : { q: q.q.trim(), type: "written", model: (q.model || "").trim() }),
    };
    setState("saving");
    setErrorText("");
    try {
      const item = await saveTeacherItem<CustomExam>("exam", payload.title, payload);
      setLink(studentLink(payload, item.id));
      setState("saved");
      load();
    } catch {
      setLink(studentLink(payload));
      setState("fallback");
    }
    setCopied(false);
  }

  async function copy() {
    try { await navigator.clipboard.writeText(link); } catch {
      const ta = document.createElement("textarea");
      ta.value = link; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const patch = (i: number, p: Partial<CustomQuestion>) =>
    setQs(qs.map((x, j) => (j === i ? { ...x, ...p } : x)));

  return (
    <div className="note" style={{ marginTop: 24 }}>
      <h2 style={{ marginTop: 0 }}>{t("examBuilder.title")}</h2>
      <p className="sub">{t("examBuilder.sub")}</p>
      <div style={{ display: "grid", gap: 12 }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder={t("examBuilder.titlePlaceholder")} aria-label={t("examBuilder.titlePlaceholder")} style={input} />
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          <span className="sub" style={{ fontSize: 16 }}>{t("examBuilder.emojiLabel")}</span>
          {EMOJIS.map((e) => (
            <button key={e} type="button" onClick={() => setEmoji(e)} aria-label={e}
              style={{
                fontSize: 24, padding: "4px 10px", borderRadius: 12, cursor: "pointer",
                border: emoji === e ? "3px solid #0f766e" : "3px solid #e7e5e4",
                background: emoji === e ? "#ccfbf1" : "#fff",
              }}>{e}</button>
          ))}
        </div>
        <input value={student} onChange={(e) => setStudent(e.target.value)}
          placeholder={t("dash.studentName")} aria-label={t("dash.studentName")} style={input} />
      </div>

      {qs.map((q, i) => (
        <div key={i} className="card" style={{ marginTop: 14, padding: 16 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
            <span style={{ fontWeight: 900 }}>{t("exam.questionN", { i: i + 1 })}</span>
            <button type="button" className="btn" onClick={() => patch(i, { type: "mcq", choices: q.choices?.length ? q.choices : ["", "", ""], answer: q.answer ?? 0 })}
              style={{ border: 0, cursor: "pointer", fontFamily: "inherit", marginTop: 0, background: q.type === "mcq" ? "#0f766e" : "#e7e5e4", color: q.type === "mcq" ? "#fff" : "#44403c" }}>
              {t("examBuilder.typeMcq")}
            </button>
            <button type="button" className="btn" onClick={() => patch(i, { type: "written" })}
              style={{ border: 0, cursor: "pointer", fontFamily: "inherit", marginTop: 0, background: q.type === "written" ? "#0f766e" : "#e7e5e4", color: q.type === "written" ? "#fff" : "#44403c" }}>
              {t("examBuilder.typeWritten")}
            </button>
            <button type="button" className="btn" aria-label={t("examBuilder.removeQuestion")} disabled={qs.length <= 1}
              style={{ border: 0, cursor: "pointer", fontFamily: "inherit", background: "#dc2626", marginTop: 0, marginInlineStart: "auto" }}
              onClick={() => setQs(qs.filter((_, j) => j !== i))}>✕</button>
          </div>
          <input value={q.q} dir="rtl" lang="ar"
            placeholder={t("examBuilder.questionPlaceholder")} aria-label={t("examBuilder.questionPlaceholder")}
            onChange={(e) => patch(i, { q: e.target.value })} style={input} />
          {q.type === "mcq" ? (
            <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
              <p className="sub" style={{ margin: 0, fontSize: 15 }}>{t("examBuilder.choicesHint")}</p>
              {(q.choices || []).map((c, j) => (
                <label key={j} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <input type="radio" name={`correct-${i}`} checked={q.answer === j}
                    onChange={() => patch(i, { answer: j })}
                    aria-label={t("examBuilder.correctChoice")}
                    style={{ width: 24, height: 24, accentColor: "#0f766e", flexShrink: 0 }} />
                  <input value={c} dir="rtl" lang="ar"
                    placeholder={t("examBuilder.choicePlaceholder", { n: j + 1 })}
                    aria-label={t("examBuilder.choicePlaceholder", { n: j + 1 })}
                    onChange={(e) => patch(i, { choices: (q.choices || []).map((x, k) => k === j ? e.target.value : x) })}
                    style={{ ...input, borderColor: q.answer === j ? "#0f766e" : "#14b8a6", background: q.answer === j ? "#ecfdf5" : "#fff" }} />
                  {(q.choices || []).length > 2 && (
                    <button type="button" aria-label={t("examBuilder.removeChoice")}
                      style={{ border: 0, background: "#dc2626", color: "#fff", borderRadius: 999, width: 36, height: 36, cursor: "pointer", flexShrink: 0 }}
                      onClick={() => {
                        const choices = (q.choices || []).filter((_, k) => k !== j);
                        patch(i, { choices, answer: Math.min(q.answer ?? 0, choices.length - 1) });
                      }}>✕</button>
                  )}
                </label>
              ))}
              {(q.choices || []).length < 5 && (
                <button type="button" className="btn"
                  style={{ border: 0, cursor: "pointer", fontFamily: "inherit", background: "#d97706", justifySelf: "start" }}
                  onClick={() => patch(i, { choices: [...(q.choices || []), ""] })}>
                  {t("examBuilder.addChoice")}
                </button>
              )}
            </div>
          ) : (
            <input value={q.model || ""} dir="rtl" lang="ar"
              placeholder={t("examBuilder.modelPlaceholder")} aria-label={t("examBuilder.modelPlaceholder")}
              onChange={(e) => patch(i, { model: e.target.value })}
              style={{ ...input, marginTop: 10 }} />
          )}
        </div>
      ))}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
        <button type="button" className="btn" onClick={() => setQs([...qs, blankMcq()])}
          style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 17, background: "#d97706" }}>
          {t("examBuilder.addMcq")}
        </button>
        <button type="button" className="btn" onClick={() => setQs([...qs, blankWritten()])}
          style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 17, background: "#d97706" }}>
          {t("examBuilder.addWritten")}
        </button>
      </div>

      <div style={{ marginTop: 18 }}>
        <button type="button" className="btn" onClick={save} disabled={state === "saving"}
          style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 19, padding: "12px 30px" }}>
          {state === "saving" ? t("party.saving") : t("examBuilder.saveAndLink")}
        </button>
        {state === "saved" && <p className="sub">{t("examBuilder.saved")}</p>}
        {state === "fallback" && <p className="sub">{t("party.fallbackNote")}</p>}
        {state === "error" && <p className="sub" style={{ color: "#b91c1c" }}>{errorText || t("party.error")}</p>}
        {link && (
          <div style={{ marginTop: 10 }}>
            <p dir="ltr" style={{ fontSize: 13, wordBreak: "break-all", color: "#6b5b3e" }}>{link}</p>
            <button type="button" className="btn" onClick={copy}
              style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 17 }}>
              {copied ? t("dash.copied") : t("dash.copy")}
            </button>{" "}
            <a className="btn" style={{ background: "#d97706" }} href={link.replace(BASE, "")} target="_blank" rel="noreferrer">
              {t("dash.preview")}
            </a>
          </div>
        )}
      </div>

      {saved.length > 0 && (
        <div style={{ marginTop: 22 }}>
          <h3>{t("examBuilder.myExams")}</h3>
          {saved.map((item) => (
            <div key={item.id} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 8 }}>
              <span style={{ fontWeight: 900, flex: 1, minWidth: 140 }}>
                {item.payload?.emoji || "📝"} {item.title}
                <span className="sub" style={{ fontSize: 15 }}> ({t("examBuilder.questionCount", { n: item.payload?.qs?.length || 0 })})</span>
              </span>
              <button type="button" className="btn"
                style={{ border: 0, cursor: "pointer", fontFamily: "inherit", marginTop: 0 }}
                onClick={() => { setLink(studentLink(item.payload, item.id)); setState("saved"); }}>
                {t("party.makeLink")}
              </button>
              <button type="button" className="btn" aria-label={t("party.delete")}
                style={{ border: 0, cursor: "pointer", fontFamily: "inherit", background: "#dc2626", marginTop: 0 }}
                onClick={async () => { try { await deleteOwnItem(item.id); load(); } catch { setState("error"); } }}>
                🗑
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
