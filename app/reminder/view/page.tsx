"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLang } from "@/components/LanguageProvider";
import ReminderCard from "@/components/ReminderCard";
import ClassicReminder from "@/components/ClassicReminder";
import { saveResult } from "@/lib/games/save-result";

// صفحة تذكير الطالب: رابط شخصي ?name=&t= بلا تنقل موقع ولا زر تثبيت،
// وإكمال خطوات الاستعداد يرسل نتيجة للوحة المعلمة.
function ReminderView() {
  const { t } = useLang();
  const search = useSearchParams();
  const preset = (search.get("name") || "").trim();
  const teacher = (search.get("t") || "").trim().toLowerCase();
  const design = search.get("design") === "classic" ? "classic" : "crown";
  const circle = (search.get("circle") || "").trim();
  const time = (search.get("time") || "").trim();
  const day = (search.get("day") || "").trim();
  const lesson = (search.get("lesson") || "").trim();
  const [name, setName] = useState(preset);
  const [sent, setSent] = useState(false);

  async function complete(steps: string[]) {
    const student = name.trim() || preset || "بدون اسم";
    await saveResult(student, "reminder", steps.length, steps.length, teacher,
      steps.map((s) => ({ q: s, given: t("reminders.ready"), correct: "", type: "reminder", section: "reminder" })));
    setSent(true);
  }
  const props = { circle, time, day, lesson, student: name.trim() || preset, onComplete: complete };
  return (
    <main className="wrap" style={{ maxWidth: 700 }}>
      {!preset && (
        <p style={{ textAlign: "center" }}>
          <input value={name} onChange={(e) => setName(e.target.value)}
            placeholder={t("exam.writeYourName")} aria-label={t("exam.writeYourName")}
            style={{ fontSize: 20, padding: 12, borderRadius: 14, border: "2px solid #14b8a6",
              fontFamily: "inherit", textAlign: "center", width: "min(340px,90%)" }} />
        </p>
      )}
      {design === "crown" ? <ReminderCard {...props} /> : <ClassicReminder {...props} />}
      {sent && teacher && <p className="sub" style={{ textAlign: "center", fontSize: 19 }}>{t("play.resultSent")}</p>}
    </main>
  );
}
export default function Page() {
  return <Suspense fallback={null}><ReminderView /></Suspense>;
}
