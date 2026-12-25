"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { CHALLENGES } from "@/lib/games/data";
import {
  MAX_CHALLENGES,
  MIN_CHALLENGES,
  fetchOwnChallenges,
  resetOwnChallenges,
  saveOwnChallenges,
} from "@/lib/games/challenge-config";
import { getSession, getTeacher, refreshSession } from "@/lib/session";

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// تحرير تحديات عجلة التحدي الخاصة بالمعلمة المسجلة وحدها:
// تُحفظ ببريدها، ورابط طالبها (t=) يجلب تحدياتها هي.
export default function ChallengeEditor() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<string[]>(CHALLENGES);
  const [state, setState] = useState<"idle" | "loading" | "saving" | "saved" | "error">("idle");
  const [custom, setCustom] = useState(false);

  async function token(): Promise<{ token: string; email: string } | null> {
    let session = getSession();
    if (session?.expires_at && Date.now() / 1000 > session.expires_at - 60 && SB_URL && SB_KEY)
      session = (await refreshSession(SB_URL, SB_KEY)) || session;
    const email = getTeacher().email;
    return session?.access_token && email ? { token: session.access_token, email } : null;
  }

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      setState("loading");
      try {
        const auth = await token();
        if (!auth) throw new Error("session");
        const own = await fetchOwnChallenges(auth.token, auth.email);
        if (cancelled) return;
        setItems(own ?? CHALLENGES);
        setCustom(!!own);
        setState("idle");
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const filled = items.map((x) => x.trim()).filter(Boolean);
  const valid = filled.length >= MIN_CHALLENGES && filled.length === items.length;

  async function save() {
    setState("saving");
    try {
      const auth = await token();
      if (!auth) throw new Error("session");
      await saveOwnChallenges(auth.token, auth.email, filled);
      setItems(filled);
      setCustom(true);
      setState("saved");
    } catch {
      setState("error");
    }
  }

  async function reset() {
    setState("saving");
    try {
      const auth = await token();
      if (!auth) throw new Error("session");
      await resetOwnChallenges(auth.token, auth.email);
      setItems(CHALLENGES);
      setCustom(false);
      setState("saved");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="note" style={{ marginTop: 28 }}>
      <button
        className="btn"
        style={{ border: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 19 }}
        onClick={() => setOpen(!open)}
      >
        {t("dash.editChallenges")} {open ? "🔼" : "🔽"}
      </button>
      {open && (
        <div style={{ marginTop: 14 }}>
          <p className="sub">{t("dash.editChallengesSub")}</p>
          {state === "loading" && <p className="sub">{t("dash.loading")}</p>}
          {items.map((item, i) => (
            <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontWeight: 900, minWidth: 28 }}>{i + 1}</span>
              <input
                value={item}
                dir="rtl"
                lang="ar"
                onChange={(e) => { setItems(items.map((x, j) => (j === i ? e.target.value : x))); setState("idle"); }}
                aria-label={t("dash.challengeN", { n: i + 1 })}
                style={{ flex: 1, fontSize: 17, padding: 10, borderRadius: 12, border: "2px solid #14b8a6", fontFamily: "inherit" }}
              />
              <button
                className="btn"
                disabled={items.length <= MIN_CHALLENGES}
                style={{ border: 0, cursor: "pointer", fontFamily: "inherit", background: "#dc2626", padding: "8px 14px" }}
                onClick={() => { setItems(items.filter((_, j) => j !== i)); setState("idle"); }}
                aria-label={t("dash.removeChallenge")}
              >
                ✕
              </button>
            </div>
          ))}
          <p style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              className="btn"
              disabled={items.length >= MAX_CHALLENGES}
              style={{ border: 0, cursor: "pointer", fontFamily: "inherit", background: "#d97706" }}
              onClick={() => setItems([...items, ""])}
            >
              {t("dash.addChallenge")}
            </button>
            <button
              className="btn"
              disabled={!valid || state === "saving" || state === "loading"}
              style={{ border: 0, cursor: "pointer", fontFamily: "inherit" }}
              onClick={save}
            >
              {state === "saving" ? t("dash.savingCorrection") : t("dash.saveChallenges")}
            </button>
            {custom && (
              <button
                className="btn"
                disabled={state === "saving"}
                style={{ border: 0, cursor: "pointer", fontFamily: "inherit", background: "#78716c" }}
                onClick={reset}
              >
                {t("dash.resetChallenges")}
              </button>
            )}
          </p>
          {!valid && <p className="sub">{t("dash.challengesHint", { min: MIN_CHALLENGES, max: MAX_CHALLENGES })}</p>}
          {state === "saved" && <p style={{ color: "#0f766e", fontWeight: 900 }}>{t("dash.challengesSaved")}</p>}
          {state === "error" && <p className="sub">{t("dash.challengesError")}</p>}
        </div>
      )}
    </div>
  );
}
