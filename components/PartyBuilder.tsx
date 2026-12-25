"use client";
import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { getTeacher } from "@/lib/session";
import {
  deleteOwnItem, encodePayload, listOwnItems, saveTeacherItem,
  type Party, type PartySegment, type TeacherItem,
} from "@/lib/teacher-items";

const BASE = "https://baraem-platform.vercel.app";

// قوالب فصحى لفقرات الحفلة، قابلة للتعديل؛ {name} و{occasion} يُستبدلان
const SEGMENT_TEMPLATES: PartySegment[] = [
  { kind: "opening", title: "🌟 الافتتاح", text: "بِسْمِ اللهِ الرَّحْمَنِ الرَّحِيمِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى أَشْرَفِ الْمُرْسَلِينَ.\nأَهْلًا وَسَهْلًا بِكُمْ فِي حَفْلِنَا الْمُبَارَكِ بِمُنَاسَبَةِ {occasion}." },
  { kind: "dua", title: "🤲 الدعاء", text: "اللَّهُمَّ بَارِكْ لَنَا فِي {name}، وَاجْعَلِ الْقُرْآنَ رَبِيعَ قَلْبِهِ وَنُورَ صَدْرِهِ.\nاللَّهُمَّ احْفَظْهُ بِحِفْظِكَ، وَوَفِّقْهُ لِمَا تُحِبُّ وَتَرْضَى." },
  { kind: "honor", title: "🏆 التكريم", text: "نُكَرِّمُ الْيَوْمَ بَطَلَنَا {name} عَلَى جُهْدِهِ وَمُثَابَرَتِهِ.\nمُبَارَكٌ لَكَ هَذَا الْإِنْجَازُ، وَمِنْهَا إِلَى الْأَعْلَى بِإِذْنِ اللهِ." },
  { kind: "games", title: "🎡 الألعاب والمسابقات", text: "وَالْآنَ مَعَ فَقْرَةِ الْأَلْعَابِ وَالْمُسَابَقَاتِ الْمُمْتِعَةِ.\nاِسْتَعِدُّوا يَا أَبْطَالُ، وَمَنْ يُجِيبْ أَوَّلًا يَكُنْ نَجْمَ الْحَفْلِ." },
  { kind: "closing", title: "🌙 الختام", text: "وَفِي الْخِتَامِ نَشْكُرُكُمْ عَلَى حُضُورِكُمْ وَمُشَارَكَتِكُمْ فَرْحَتَنَا.\nبَارَكَ اللهُ فِيكُمْ جَمِيعًا، وَإِلَى لِقَاءٍ قَرِيبٍ بِإِذْنِ اللهِ." },
];

const input = {
  width: "100%", fontSize: 18, padding: 12, borderRadius: 14,
  border: "2px solid #14b8a6", fontFamily: "inherit",
} as const;

// منشئ حفلات حقيقي: فقرات مرتبة قابلة للتعديل تُحفظ للمعلمة،
// ورابط عرض شخصي للطالب بلا تنقل موقع، وإتمامه يصل نتيجة للوحة.
export default function PartyBuilder() {
  const { t } = useLang();
  const [title, setTitle] = useState("");
  const [student, setStudent] = useState("");
  const [occasion, setOccasion] = useState("");
  const [segments, setSegments] = useState<PartySegment[]>(SEGMENT_TEMPLATES);
  const [saved, setSaved] = useState<TeacherItem<Party>[]>([]);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "fallback" | "error">("idle");

  const load = useCallback(async () => {
    try { setSaved(await listOwnItems<Party>("party")); } catch { /* الجدول غير مشغّل بعد */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  function studentLink(payload: Party, id?: string): string {
    const q = new URLSearchParams();
    if (student.trim()) q.set("name", student.trim());
    const email = getTeacher().email;
    if (email) q.set("t", email);
    if (id) q.set("id", id);
    else q.set("d", encodePayload(payload));
    return `${BASE}/party/view?${q}`;
  }

  async function save() {
    const payload: Party = {
      title: title.trim() || t("party.defaultTitle"),
      occasion: occasion.trim(),
      segments: segments.filter((s) => s.title.trim() || s.text.trim()),
    };
    if (!payload.segments.length) { setState("error"); return; }
    setState("saving");
    try {
      const item = await saveTeacherItem<Party>("party", payload.title, payload);
      setLink(studentLink(payload, item.id));
      setState("saved");
      load();
    } catch {
      // الجدول غير مشغّل بعد: رابط احتياطي يحمل الحفلة مرمّزة ويعمل كاملاً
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

  return (
    <div className="note" style={{ marginTop: 24 }}>
      <h2 style={{ marginTop: 0 }}>{t("party.builderTitle")}</h2>
      <p className="sub">{t("party.builderSub")}</p>
      <div style={{ display: "grid", gap: 12 }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder={t("party.titlePlaceholder")} aria-label={t("party.titlePlaceholder")} style={input} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(220px,100%),1fr))", gap: 12 }}>
          <input value={student} onChange={(e) => setStudent(e.target.value)}
            placeholder={t("dash.studentName")} aria-label={t("dash.studentName")} style={input} />
          <input value={occasion} onChange={(e) => setOccasion(e.target.value)}
            placeholder={t("party.occasionPlaceholder")} aria-label={t("party.occasionPlaceholder")} style={input} />
        </div>
      </div>

      <h3>{t("party.segmentsTitle")}</h3>
      <p className="sub" style={{ fontSize: 15 }}>{t("party.placeholdersHint")}</p>
      {segments.map((s, i) => (
        <div key={i} className="card" style={{ marginBottom: 12, padding: 16 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontWeight: 900 }}>{i + 1}</span>
            <input value={s.title} dir="rtl" lang="ar" aria-label={t("party.segmentTitle")}
              onChange={(e) => setSegments(segments.map((x, j) => j === i ? { ...x, title: e.target.value } : x))}
              style={{ ...input, fontWeight: 900 }} />
            <button type="button" className="btn" aria-label={t("party.moveUp")} disabled={i === 0}
              style={{ border: 0, cursor: "pointer", fontFamily: "inherit", padding: "8px 12px", marginTop: 0 }}
              onClick={() => { const a = [...segments]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; setSegments(a); }}>⬆</button>
            <button type="button" className="btn" aria-label={t("party.moveDown")} disabled={i === segments.length - 1}
              style={{ border: 0, cursor: "pointer", fontFamily: "inherit", padding: "8px 12px", marginTop: 0 }}
              onClick={() => { const a = [...segments]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; setSegments(a); }}>⬇</button>
            <button type="button" className="btn" aria-label={t("party.removeSegment")} disabled={segments.length <= 1}
              style={{ border: 0, cursor: "pointer", fontFamily: "inherit", background: "#dc2626", padding: "8px 12px", marginTop: 0 }}
              onClick={() => setSegments(segments.filter((_, j) => j !== i))}>✕</button>
          </div>
          <textarea value={s.text} rows={3} dir="rtl" lang="ar" aria-label={t("party.segmentText")}
            onChange={(e) => setSegments(segments.map((x, j) => j === i ? { ...x, text: e.target.value } : x))}
            style={{ ...input, lineHeight: 1.9 }} />
        </div>
      ))}
      <button type="button" className="btn"
        style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 17, background: "#d97706" }}
        onClick={() => setSegments([...segments, { kind: "custom", title: "🎉 فقرة جديدة", text: "" }])}>
        {t("party.addSegment")}
      </button>

      <div style={{ marginTop: 18 }}>
        <button type="button" className="btn" onClick={save} disabled={state === "saving"}
          style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 19, padding: "12px 30px" }}>
          {state === "saving" ? t("party.saving") : t("party.saveAndLink")}
        </button>
        {state === "saved" && <p className="sub">{t("party.saved")}</p>}
        {state === "fallback" && <p className="sub">{t("party.fallbackNote")}</p>}
        {state === "error" && <p className="sub" style={{ color: "#b91c1c" }}>{t("party.error")}</p>}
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
          <h3>{t("party.myParties")}</h3>
          {saved.map((item) => (
            <div key={item.id} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 8 }}>
              <span style={{ fontWeight: 900, flex: 1, minWidth: 140 }}>🎉 {item.title}</span>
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
