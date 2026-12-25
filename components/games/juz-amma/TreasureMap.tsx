"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { STATIONS, JUZ_TOTAL, type StationStatus } from "@/lib/games/juz-amma";
import type { AnswerEntry } from "@/lib/games/save-result";
import { sound } from "@/lib/games/sound";
import Certificate from "./Certificate";

// خريطة كنز جزء عمّ: ٣٧ محطة تُفتح تدريجياً من الناس إلى النبأ،
// تقدم محفوظ على الجهاز باسم الطالب، وشهادة عند الوصول للكنز.
type Progress = { status: (StationStatus | null)[]; saved: boolean };

export default function TreasureMap({
  name,
  onSaveScore,
  onShowDone,
  onCelebrate,
}: {
  name: string;
  onSaveScore: (score: number, total: number, answers: AnswerEntry[]) => void;
  onShowDone: () => void;
  onCelebrate: () => void;
}) {
  const { t } = useLang();
  const storageKey = `baraem-juz-amma-${name.trim() || "بدون اسم"}`;
  const [status, setStatus] = useState<(StationStatus | null)[]>(Array(JUZ_TOTAL).fill(null));
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const savedRef = useRef(false);

  // استرجاع التقدم المحفوظ على الجهاز
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const p = JSON.parse(raw) as Progress;
        if (Array.isArray(p.status) && p.status.length === JUZ_TOTAL) {
          setStatus(p.status);
          setSaved(!!p.saved);
          savedRef.current = !!p.saved;
        }
      }
    } catch {
      /* تخزين غير متاح — تبدأ الخريطة من الأول */
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const doneCount = status.filter(Boolean).length;
  const memorized = status.filter((s) => s === "memorized").length;
  const current = status.findIndex((s) => !s); // أول محطة غير منجزة = المفتوحة
  const complete = doneCount === JUZ_TOTAL;

  function persist(next: (StationStatus | null)[], nextSaved: boolean) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ status: next, saved: nextSaved } satisfies Progress));
    } catch {
      /* لا شيء آخر يمكن فعله */
    }
  }

  function answersOf(st: (StationStatus | null)[]): AnswerEntry[] {
    return STATIONS.map((s, i) => ({
      q: `سُورَةُ ${s.name}`,
      given: st[i] === "memorized" ? "حَفِظْتُهَا ⭐" : "أُرَاجِعُهَا 🔁",
      correct: "حَفِظْتُهَا ⭐",
      type: "station",
      section: "خريطة كنز جزء عمّ 🗺️",
    }));
  }

  function completeStation(i: number, st: StationStatus) {
    const next = [...status];
    next[i] = st;
    setStatus(next);
    setOpen(null);
    if (st === "memorized") sound.success();
    else sound.pop();
    const done = next.filter(Boolean).length;
    if (done === JUZ_TOTAL) {
      // الوصول للكنز: احتفال + حفظ النتيجة والمحطات مرة واحدة
      onCelebrate();
      sound.fanfare();
      if (!savedRef.current) {
        savedRef.current = true;
        setSaved(true);
        persist(next, true);
        onSaveScore(done, JUZ_TOTAL, answersOf(next));
        return;
      }
    }
    persist(next, saved);
  }

  function reset() {
    const fresh: (StationStatus | null)[] = Array(JUZ_TOTAL).fill(null);
    setStatus(fresh);
    setSaved(false);
    savedRef.current = false;
    setOpen(null);
    persist(fresh, false);
    sound.pop();
  }

  // صفوف متعرجة (ثعبانية) ٤ محطات في الصف
  const rows = useMemo(() => {
    const r: number[][] = [];
    for (let i = 0; i < JUZ_TOTAL; i += 4) r.push([i, i + 1, i + 2, i + 3].filter((x) => x < JUZ_TOTAL));
    return r;
  }, []);

  if (!loaded) return <p style={{ textAlign: "center" }}>{t("play.loading")}</p>;

  if (complete) {
    return (
      <>
        <Certificate name={name} memorized={memorized} total={JUZ_TOTAL} onFinish={onShowDone} />
        <p style={{ textAlign: "center" }}>
          <button
            onClick={reset}
            style={{ border: 0, background: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 16, color: "#0f766e", textDecoration: "underline" }}
          >
            {t("juz.reset")}
          </button>
        </p>
      </>
    );
  }

  const openStation = open !== null ? STATIONS[open] : null;

  return (
    <div>
      <div className="note" style={{ textAlign: "center" }}>
        <p style={{ fontSize: 20, margin: "4px 0" }}>{t("juz.hint")}</p>
        <p style={{ fontSize: 22, fontWeight: 900, color: "#0f766e", margin: "4px 0" }}>
          ⭐ {t("juz.progress", { n: doneCount, total: JUZ_TOTAL })}
        </p>
        <div style={{ height: 16, borderRadius: 99, background: "#e5e7eb", overflow: "hidden", margin: "8px 4px" }}>
          <div
            style={{
              height: "100%",
              width: `${(doneCount / JUZ_TOTAL) * 100}%`,
              background: "linear-gradient(90deg,#14b8a6,#f59e0b)",
              borderRadius: 99,
              transition: "width .5s",
            }}
          />
        </div>
        {doneCount > 0 && <p style={{ fontSize: 16, color: "#6b7280" }}>{t("juz.savedProgress")}</p>}
      </div>

      {openStation && open !== null && (
        <div
          className="note"
          style={{ textAlign: "center", border: "3px solid #f59e0b", background: "#fffbeb" }}
          dir="rtl"
          lang="ar"
        >
          <div style={{ fontSize: 56 }}>{openStation.emoji}</div>
          <h2 style={{ color: "#92400e", margin: "6px 0" }}>
            {t("juz.stationOf", { i: open + 1, total: JUZ_TOTAL })}
          </h2>
          <p style={{ fontSize: 30, fontWeight: 900 }}>سُورَةُ {openStation.name}</p>
          <p style={{ fontSize: 19 }}>{t("juz.readHint")}</p>
          <p style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              className="btn"
              style={{ border: 0, cursor: "pointer", fontSize: 20, fontFamily: "inherit" }}
              onClick={() => completeStation(open, "memorized")}
            >
              {t("juz.memorized")}
            </button>
            <button
              className="btn"
              style={{ border: 0, cursor: "pointer", fontSize: 20, fontFamily: "inherit", background: "#f59e0b" }}
              onClick={() => completeStation(open, "review")}
            >
              {t("juz.review")}
            </button>
          </p>
        </div>
      )}

      <div
        dir="rtl"
        style={{
          background: "linear-gradient(180deg,#fef9c3,#dcfce7)",
          borderRadius: 24,
          padding: "18px 10px",
          border: "3px dashed #d97706",
        }}
      >
        <div style={{ textAlign: "center", fontSize: 30 }}>🚩 {t("juz.start")}</div>
        {rows.map((row, ri) => (
          <div key={ri}>
            <div
              style={{
                display: "flex",
                flexDirection: ri % 2 ? "row-reverse" : "row",
                justifyContent: "space-around",
                alignItems: "flex-start",
                padding: "10px 0 2px",
              }}
            >
              {row.map((i) => {
                const s = STATIONS[i];
                const st = status[i];
                const isCurrent = i === current;
                const locked = !st && !isCurrent;
                return (
                  <button
                    key={i}
                    disabled={locked}
                    onClick={() => {
                      sound.pop();
                      setOpen(isCurrent ? i : null);
                      if (!isCurrent && st) setOpen(i);
                    }}
                    aria-label={`سُورَةُ ${s.name}`}
                    style={{
                      border: 0,
                      background: "none",
                      cursor: locked ? "default" : "pointer",
                      fontFamily: "inherit",
                      width: "24%",
                      textAlign: "center",
                      padding: 0,
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 62,
                        height: 62,
                        margin: "0 auto",
                        borderRadius: "50%",
                        fontSize: 28,
                        background: st ? "#14b8a6" : isCurrent ? "#f59e0b" : "#d1d5db",
                        border: isCurrent ? "4px solid #92400e" : "3px solid #fff",
                        boxShadow: isCurrent ? "0 0 0 5px #fde68a" : "0 2px 6px rgba(0,0,0,.15)",
                        opacity: locked ? 0.55 : 1,
                      }}
                    >
                      {st ? (st === "memorized" ? "⭐" : "🔁") : locked ? "🔒" : s.emoji}
                    </span>
                    <span
                      style={{
                        display: "block",
                        fontSize: 14,
                        fontWeight: isCurrent ? 900 : 600,
                        color: locked ? "#9ca3af" : "#1f2937",
                        marginTop: 4,
                        lineHeight: 1.5,
                      }}
                      lang="ar"
                    >
                      {i + 1}. {s.name}
                    </span>
                  </button>
                );
              })}
            </div>
            {ri < rows.length - 1 && (
              <div style={{ textAlign: ri % 2 ? "left" : "right", padding: "0 12%", color: "#d97706", fontSize: 20, lineHeight: 1 }}>
                ┊
              </div>
            )}
          </div>
        ))}
        <div style={{ textAlign: "center", fontSize: 40, paddingTop: 8 }}>
          🏆 {t("juz.treasure")}
        </div>
      </div>

      {doneCount > 0 && (
        <p style={{ textAlign: "center" }}>
          <button
            onClick={reset}
            style={{ border: 0, background: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 16, color: "#0f766e", textDecoration: "underline" }}
          >
            {t("juz.reset")}
          </button>
        </p>
      )}
    </div>
  );
}
