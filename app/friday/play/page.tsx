"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLang } from "@/components/LanguageProvider";
import FridayGame from "@/components/FridayGame";
import { saveResult } from "@/lib/games/save-result";

// صفحة أنشطة الجمعة للطالب: رابط شخصي ?name=&t= بلا تنقل ولا زر تثبيت.
function FridayPlay() {
  const { t } = useLang();
  const search = useSearchParams();
  const preset = (search.get("name") || "").trim();
  const teacher = (search.get("t") || "").trim().toLowerCase();
  const [name, setName] = useState(preset);
  const [sent, setSent] = useState(false);
  async function complete(score: number, total: number, answers: { q: string; given: string; correct: string }[]) {
    await saveResult(name.trim() || preset || "بدون اسم", "friday", score, total, teacher,
      answers.map((a) => ({ ...a, type: "friday", section: "friday" })));
    setSent(true);
  }
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      {!preset && (
        <p style={{ textAlign: "center" }}>
          <input value={name} onChange={(e) => setName(e.target.value)}
            placeholder={t("exam.writeYourName")} aria-label={t("exam.writeYourName")}
            style={{ fontSize: 20, padding: 12, borderRadius: 14, border: "2px solid #14b8a6",
              fontFamily: "inherit", textAlign: "center", width: "min(340px,90%)" }} />
        </p>
      )}
      <FridayGame student={name.trim() || preset} onComplete={complete} />
      {sent && teacher && <p className="sub" style={{ textAlign: "center", fontSize: 19 }}>{t("play.resultSent")}</p>}
    </main>
  );
}
export default function Page() {
  return <Suspense fallback={null}><FridayPlay /></Suspense>;
}
