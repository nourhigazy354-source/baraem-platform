"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLang } from "@/components/LanguageProvider";
import Celebration from "@/components/games/Celebration";
import { saveResult } from "@/lib/games/save-result";
import { sound } from "@/lib/games/sound";
import { decodePayload, fetchTeacherItem, type Party } from "@/lib/teacher-items";

// صفحة عرض الحفلة للطالب: رابط شخصي ?name=&t= بلا تنقل موقع،
// فقرة فقرة، وزر الإتمام يرسل النتيجة للوحة المعلمة.
function PartyView() {
  const { t } = useLang();
  const search = useSearchParams();
  const preset = (search.get("name") || "").trim();
  const teacher = (search.get("t") || "").trim().toLowerCase();
  const id = (search.get("id") || "").trim();
  const encoded = search.get("d") || "";
  const [party, setParty] = useState<Party | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ok" | "notfound">("loading");
  const [name, setName] = useState(preset);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const fromLink = encoded ? decodePayload<Party>(encoded) : null;
      if (fromLink?.segments?.length) {
        if (!cancelled) { setParty(fromLink); setLoadState("ok"); }
        return;
      }
      const item = id ? await fetchTeacherItem<Party>(id) : null;
      if (cancelled) return;
      if (item?.payload?.segments?.length) { setParty(item.payload); setLoadState("ok"); }
      else setLoadState("notfound");
    })();
    return () => { cancelled = true; };
  }, [id, encoded]);

  if (loadState === "loading")
    return <main className="wrap" style={{ textAlign: "center" }}><p className="sub">{t("party.loading")}</p></main>;
  if (loadState === "notfound" || !party)
    return (
      <main className="wrap" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 64 }}>🎉</div>
        <h1>{t("party.notFound")}</h1>
        <p className="sub">{t("exam.askTeacher")}</p>
      </main>
    );

  const fill = (s: string) =>
    s.split("{name}").join(name.trim() || preset || "بطلنا")
     .split("{occasion}").join(party.occasion || "حفلنا");
  const total = party.segments.length;
  const seg = party.segments[Math.min(step, total - 1)];

  async function finish() {
    setSending(true);
    const student = name.trim() || preset || "بدون اسم";
    await saveResult(
      student,
      "party",
      total,
      total,
      teacher,
      party!.segments.map((s) => ({
        q: fill(s.title), given: t("party.attended"), correct: "", type: "party", section: "party",
      }))
    );
    sound.fanfare();
    setSending(false);
    setDone(true);
  }

  if (done)
    return (
      <main className="wrap" style={{ textAlign: "center", paddingTop: 60 }}>
        <Celebration burst={1} />
        <div style={{ fontSize: 80 }}>🎉🏆🌸</div>
        <h1 style={{ color: "#0f766e" }}>{t("party.doneTitle", { name: name.trim() || preset || "" })}</h1>
        <p className="sub" style={{ fontSize: 22 }}>{t("party.doneText")}</p>
      </main>
    );

  return (
    <main className="wrap" style={{ maxWidth: 760, textAlign: "center" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/baraem-itkan-logo.png" alt="براعم إتقان" style={{ height: 96, objectFit: "contain" }} />
      <div style={{ fontSize: 52 }}>🎉</div>
      <h1 dir="rtl" lang="ar" style={{ color: "#0f766e", margin: "6px 0" }}>{fill(party.title)}</h1>
      {preset
        ? <p style={{ fontSize: 24, fontWeight: 900 }}>{t("party.ofStudent", { name: preset })}</p>
        : <p><input value={name} onChange={(e) => setName(e.target.value)}
            placeholder={t("exam.writeYourName")} aria-label={t("exam.writeYourName")}
            style={{ fontSize: 20, padding: 12, borderRadius: 14, border: "2px solid #14b8a6", fontFamily: "inherit", textAlign: "center", width: "min(340px,90%)" }} /></p>}

      <div aria-hidden style={{ height: 14, background: "#fde68a", borderRadius: 999, overflow: "hidden", margin: "18px 0" }}>
        <div style={{ height: "100%", width: `${((step + 1) / total) * 100}%`, background: "#0f766e", borderRadius: 999, transition: "width .4s ease" }} />
      </div>
      <p className="sub" style={{ marginTop: 0 }}>{t("party.segmentOf", { i: step + 1, total })}</p>

      <section className="card" style={{ padding: "30px 22px" }}>
        <h2 dir="rtl" lang="ar" style={{ fontSize: 30, color: "#0f766e", margin: "4px 0 14px" }}>{fill(seg.title)}</h2>
        <p dir="rtl" lang="ar" style={{ fontSize: 24, lineHeight: 2.1, whiteSpace: "pre-line", margin: 0 }}>{fill(seg.text)}</p>
      </section>

      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", margin: "28px 0 50px" }}>
        {step > 0 && (
          <button type="button" className="btn" onClick={() => setStep(step - 1)}
            style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 20, background: "#e7e5e4", color: "#44403c", padding: "14px 30px" }}>
            {t("party.prev")}
          </button>
        )}
        {step < total - 1 ? (
          <button type="button" className="btn"
            onClick={() => { sound.success(); setStep(step + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 24, padding: "14px 44px" }}>
            {t("party.next")}
          </button>
        ) : (
          <button type="button" className="btn" onClick={finish} disabled={sending}
            style={{ border: 0, cursor: sending ? "wait" : "pointer", fontFamily: "inherit", fontSize: 24, padding: "14px 44px", opacity: sending ? 0.6 : 1 }}>
            {sending ? t("exam.sending") : t("party.finish")}
          </button>
        )}
      </div>
    </main>
  );
}

function Loading() {
  const { t } = useLang();
  return <main className="wrap" style={{ textAlign: "center" }}><p className="sub">{t("party.loading")}</p></main>;
}
export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <PartyView />
    </Suspense>
  );
}
