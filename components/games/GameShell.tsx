"use client";
import type { ReactNode } from "react";
import { useLang } from "@/components/LanguageProvider";
import Celebration from "./Celebration";
import type { SaveOutcome } from "@/lib/games/save-result";

export type ShellState = {
  slug: string;
  name: string;
  presetName: string;
  female?: boolean;
  started: boolean;
  done: boolean;
  score: number;
  total: number;
  saved: SaveOutcome | null;
  burst: number;
  onNameChange: (v: string) => void;
  onStart: () => void;
  onRetrySend: () => void;
  children: ReactNode;
};

// هيكل اللعبة المشترك: الشعار والعنوان، شاشة الترحيب، وشاشة النهاية مع الاحتفال.
export default function GameShell(p: ShellState) {
  const { t } = useLang();
  const welcomeKey = p.female === undefined ? "play.welcomeName" : p.female ? "play.welcomeNameF" : "play.welcomeNameM";
  const doneKey = p.female === undefined ? "play.wellDoneName" : p.female ? "play.wellDoneNameF" : "play.wellDoneNameM";
  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <Celebration burst={p.burst} />
      <div style={{ textAlign: "center" }}>
        <img src="/baraem-itkan-logo.png" alt="براعم إتقان" style={{ height: 96, objectFit: "contain" }} />
        <h1 style={{ color: "#0f766e" }}>{t("play." + p.slug)}</h1>
      </div>
      {!p.started && (
        <div className="note" style={{ textAlign: "center" }}>
          {p.presetName ? (
            <>
              <h2>{t(welcomeKey, { name: p.presetName })}</h2>
              <p className="sub">{t("play.teacherSent")}</p>
            </>
          ) : (
            <>
              <h2>{t("play.welcome")}</h2>
              <p className="sub">{t("play.writeNameStart")}</p>
              <input
                value={p.name}
                onChange={(e) => p.onNameChange(e.target.value)}
                placeholder={t("dash.studentName")}
                style={{ fontSize: 20, padding: 12, borderRadius: 14, border: "2px solid #14b8a6", width: "90%", textAlign: "center", fontFamily: "inherit" }}
              />
            </>
          )}
          <p>
            <button className="btn" style={{ border: 0, cursor: "pointer", fontSize: 22, fontFamily: "inherit" }} disabled={!p.name.trim()} onClick={p.onStart}>
              {t("play.start")}
            </button>
          </p>
        </div>
      )}
      {p.started && !p.done && p.children}
      {p.done && (
        <div className="note" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 64 }}>🎉⭐👑</div>
          <h2>{t(doneKey, { name: p.name })}</h2>
          <p style={{ fontSize: 24 }}>{t("play.yourScore", { score: p.score, total: p.total })}</p>
          <p style={{ fontSize: 26 }}>{"⭐".repeat(Math.max(1, Math.round((p.score / Math.max(1, p.total)) * 5)))}</p>
          {p.saved === "saved" && <p style={{ color: "#0f766e", fontWeight: 900, fontSize: 20 }}>{t("play.resultSent")}</p>}
          {p.saved === "queued" && (
            <>
              <p style={{ fontSize: 18 }}>{t("play.resultQueued")}</p>
              <button className="btn" style={{ border: 0, cursor: "pointer", fontFamily: "inherit" }} onClick={p.onRetrySend}>
                {t("play.retrySend")}
              </button>
            </>
          )}
          {p.saved === null && <p>{t("play.sendingResult")}</p>}
        </div>
      )}
    </main>
  );
}
