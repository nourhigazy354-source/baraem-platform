"use client";
import { useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { ADAB_ACTIVITIES, ADAB_LESSON, ADAB_TOTAL, type Activity } from "@/lib/games/adab-shurb";
import { sound } from "@/lib/games/sound";
import type { AnswerEntry } from "@/lib/games/save-result";

// لعبة آداب الشرب الكاملة: تذكير بالدرس ثم ٩ أنشطة متنوعة.
// نجمة لكل نشاط يُجاب صحيحاً من أول محاولة، والمحاولة الخاطئة تعطي تلميحاً وإعادة.
// تُحفظ إجابة كل نشاط (أول محاولة إن أخطأ) لتراها المعلمة في لوحتها.
export default function AdabShurbGame({
  onFinish,
}: {
  onFinish: (score: number, answers: AnswerEntry[]) => void;
}) {
  const { t } = useLang();
  const [stage, setStage] = useState<"lesson" | number>("lesson");
  const [stars, setStars] = useState(0);
  const answersRef = useRef<AnswerEntry[]>([]);
  const starsRef = useRef(0);

  function complete(entry: AnswerEntry, firstTry: boolean) {
    answersRef.current = [...answersRef.current, entry];
    if (firstTry) {
      starsRef.current += 1;
      setStars(starsRef.current);
    }
    sound.success();
    setTimeout(() => {
      if (typeof stage === "number" && stage + 1 >= ADAB_ACTIVITIES.length) {
        onFinish(starsRef.current, answersRef.current);
      } else if (typeof stage === "number") {
        setStage(stage + 1);
      }
    }, 1200);
  }

  if (stage === "lesson") {
    return (
      <div className="note" style={{ textAlign: "center" }}>
        <h2 style={{ color: "#0f766e", marginTop: 4 }}>{t("adab.reminderTitle")}</h2>
        <p className="sub">{t("adab.reminderSub")}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, margin: "16px 0" }}>
          {ADAB_LESSON.map((c, i) => (
            <div key={i} style={{ background: "#fff", border: "2px solid #99f6e4", borderRadius: 18, padding: "16px 10px" }}>
              <div style={{ fontSize: 44, lineHeight: 1.3 }}>{c.emoji}</div>
              <div dir="rtl" lang="ar" style={{ fontSize: 19, fontWeight: 800, lineHeight: 1.9 }}>{c.text}</div>
            </div>
          ))}
        </div>
        <button
          className="btn"
          style={{ border: 0, cursor: "pointer", fontSize: 22, fontFamily: "inherit" }}
          onClick={() => { sound.pop(); setStage(0); }}
        >
          {t("adab.startActivities")}
        </button>
      </div>
    );
  }

  const act = ADAB_ACTIVITIES[stage];
  return (
    <div className="note" style={{ textAlign: "center" }}>
      <p style={{ fontWeight: 800, fontSize: 18 }}>
        {t("adab.activityOf", { i: stage + 1, total: ADAB_TOTAL })} &nbsp; {"⭐".repeat(stars)}
      </p>
      <div style={{ height: 12, background: "#ccfbf1", borderRadius: 999, overflow: "hidden", marginBottom: 14 }}>
        <div style={{ height: "100%", width: `${(stage / ADAB_TOTAL) * 100}%`, background: "#14b8a6", transition: "width .4s ease" }} />
      </div>
      <ActivityView key={stage} act={act} onComplete={complete} />
    </div>
  );
}

function Prompt({ text }: { text: string }) {
  return (
    <h2 dir="rtl" lang="ar" style={{ fontSize: 28, lineHeight: 1.9, margin: "8px 0 16px" }}>
      {text}
    </h2>
  );
}

const choiceBtn = (state: "idle" | "wrong" | "right" | "dim"): React.CSSProperties => ({
  fontSize: 22,
  padding: 16,
  borderRadius: 16,
  cursor: state === "idle" ? "pointer" : "default",
  fontFamily: "inherit",
  fontWeight: 800,
  border: "2px solid #14b8a6",
  background: state === "right" ? "#bbf7d0" : state === "wrong" ? "#fecaca" : "#fff",
  opacity: state === "dim" ? 0.55 : 1,
  minHeight: 64,
});

function Feedback({ state }: { state: "idle" | "wrong" | "right" }) {
  const { t } = useLang();
  if (state === "idle") return null;
  return (
    <p style={{ fontSize: 22, fontWeight: 900, color: state === "right" ? "#0f766e" : "#b45309" }}>
      {state === "right" ? t("adab.correctPraise") : t("adab.wrongHint")}
    </p>
  );
}

function ActivityView({
  act,
  onComplete,
}: {
  act: Activity;
  onComplete: (entry: AnswerEntry, firstTry: boolean) => void;
}) {
  const { t } = useLang();
  const [feedback, setFeedback] = useState<"idle" | "wrong" | "right">("idle");
  const [wrongPicks, setWrongPicks] = useState<Set<string>>(new Set());
  const [firstGiven, setFirstGiven] = useState<string | null>(null);
  const [orderDone, setOrderDone] = useState<number[]>([]);
  const [matchLeft, setMatchLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const doneRef = useRef(false);

  function finish(given: string, correct: string, type: string) {
    if (doneRef.current) return;
    doneRef.current = true;
    setFeedback("right");
    onComplete(
      { q: act.prompt, given: firstGiven ?? given, correct, type, section: "adab" },
      firstGiven === null
    );
  }

  function wrong(given: string, key: string) {
    sound.tryAgain();
    setFeedback("wrong");
    setWrongPicks((s) => new Set(s).add(key));
    if (firstGiven === null) setFirstGiven(given);
  }

  if (act.kind === "movement") {
    return (
      <div>
        <div style={{ fontSize: 64 }}>🥤✋</div>
        <Prompt text={act.prompt} />
        <button
          className="btn"
          style={{ border: 0, cursor: "pointer", fontSize: 22, fontFamily: "inherit" }}
          onClick={() => finish(t("adab.movementDone"), "", "movement")}
        >
          {t("adab.movementBtn")}
        </button>
        <Feedback state={feedback} />
      </div>
    );
  }

  if (act.kind === "truefalse") {
    const opts = [
      { label: t("adab.trueBtn"), value: true, emoji: "✅" },
      { label: t("adab.falseBtn"), value: false, emoji: "❌" },
    ];
    return (
      <div>
        <Prompt text={act.prompt} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {opts.map((o) => {
            const key = String(o.value);
            const state = feedback === "right" && o.value === act.answer ? "right"
              : wrongPicks.has(key) ? "wrong" : feedback === "right" ? "dim" : "idle";
            return (
              <button key={key} style={{ ...choiceBtn(state), fontSize: 26 }} disabled={state !== "idle"}
                onClick={() => o.value === act.answer
                  ? finish(o.label, act.answer ? t("adab.trueBtn") : t("adab.falseBtn"), "mcq")
                  : wrong(o.label, key)}>
                {o.emoji} {o.label}
              </button>
            );
          })}
        </div>
        <Feedback state={feedback} />
      </div>
    );
  }

  if (act.kind === "order") {
    const next = orderDone.length;
    return (
      <div>
        <Prompt text={act.prompt} />
        <p className="sub" style={{ marginTop: 0 }}>{t("adab.orderHint")}</p>
        <div dir="rtl" lang="ar" style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", minHeight: 52, marginBottom: 12 }}>
          {orderDone.map((s, i) => (
            <span key={i} style={{ background: "#bbf7d0", border: "2px solid #14b8a6", borderRadius: 999, padding: "6px 14px", fontWeight: 800, fontSize: 18 }}>
              {i + 1}. {act.steps[s]} ✅
            </span>
          ))}
        </div>
        <div style={{ display: "grid", gap: 12 }}>
          {act.shuffled.filter((s) => !orderDone.includes(s)).map((s) => {
            const key = "step" + s;
            return (
              <button key={s} style={choiceBtn(wrongPicks.has(key) ? "wrong" : "idle")}
                onClick={() => {
                  if (s === next) {
                    sound.pop();
                    setFeedback("idle");
                    const nd = [...orderDone, s];
                    setOrderDone(nd);
                    if (nd.length === act.steps.length)
                      finish(act.steps.join(" ← "), act.steps.join(" ← "), "mcq");
                  } else {
                    wrong(t("adab.orderWrong"), key);
                  }
                }}>
                <span dir="rtl" lang="ar">{act.steps[s]}</span>
              </button>
            );
          })}
        </div>
        <Feedback state={feedback} />
      </div>
    );
  }

  if (act.kind === "match") {
    return (
      <div>
        <Prompt text={act.prompt} />
        <p className="sub" style={{ marginTop: 0 }}>{t("adab.matchHint")}</p>
        <div dir="rtl" lang="ar" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
            {act.pairs.map((p, i) => (
              <button key={i} disabled={matched.has(i)}
                style={choiceBtn(matched.has(i) ? "right" : matchLeft === i ? "dim" : "idle")}
                onClick={() => { sound.pop(); setMatchLeft(i); setFeedback("idle"); }}>
                {p.left} {matched.has(i) ? "✅" : ""}
              </button>
            ))}
          </div>
          <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
            {act.shuffledRight.map((ri) => {
              const key = "right" + ri;
              return (
                <button key={ri} disabled={matched.has(ri)}
                  style={choiceBtn(matched.has(ri) ? "right" : wrongPicks.has(key) ? "wrong" : "idle")}
                  onClick={() => {
                    if (matchLeft === null) return;
                    if (ri === matchLeft) {
                      sound.pop();
                      setFeedback("idle");
                      const nm = new Set(matched).add(ri);
                      setMatched(nm);
                      setMatchLeft(null);
                      if (nm.size === act.pairs.length)
                        finish(
                          act.pairs.map((p) => `${p.left} ← ${p.right}`).join("، "),
                          act.pairs.map((p) => `${p.left} ← ${p.right}`).join("، "),
                          "mcq"
                        );
                    } else {
                      wrong(t("adab.matchWrong"), key);
                    }
                  }}>
                  {act.pairs[ri].right} {matched.has(ri) ? "✅" : ""}
                </button>
              );
            })}
          </div>
        </div>
        <Feedback state={feedback} />
      </div>
    );
  }

  // choice / complete / scenario / picture
  const picture = act.kind === "picture";
  return (
    <div>
      <Prompt text={act.prompt} />
      <div style={{ display: "grid", gridTemplateColumns: picture ? "1fr 1fr" : "1fr", gap: 12 }}>
        {act.choices.map((c, idx) => {
          const key = "c" + idx;
          const state = feedback === "right" && idx === act.answer ? "right"
            : wrongPicks.has(key) ? "wrong" : feedback === "right" ? "dim" : "idle";
          return (
            <button key={idx} style={choiceBtn(state)} disabled={state !== "idle"}
              onClick={() => idx === act.answer
                ? finish(c.text, act.choices[act.answer].text, "mcq")
                : wrong(c.text, key)}>
              {c.emoji && <span style={{ fontSize: 52, display: "block", lineHeight: 1.3 }}>{c.emoji}</span>}
              <span dir="rtl" lang="ar">{c.text}</span>
              {state === "right" ? " ✅" : state === "wrong" ? " ❌" : ""}
            </button>
          );
        })}
      </div>
      <Feedback state={feedback} />
    </div>
  );
}
