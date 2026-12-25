// إعدادات عجلة التحدي الخاصة بكل معلمة (جدول game_configs في Supabase).
// صفحة الطالب تقرأ تحديات معلمته من t= دون تسجيل دخول؛ إن لم يوجد الجدول
// أو الصف أو فشل الجلب، نرجع للتحديات الافتراضية بهدوء.
import { CHALLENGES } from "./data";

export const CHALLENGE_SLUG = "challenge-wheel";
export const MIN_CHALLENGES = 4;
export const MAX_CHALLENGES = 24;

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function cleanChallenges(v: unknown): string[] | null {
  if (!Array.isArray(v)) return null;
  const items = v.map((x) => String(x ?? "").trim()).filter(Boolean).slice(0, MAX_CHALLENGES);
  return items.length >= MIN_CHALLENGES ? items : null;
}

export async function fetchTeacherChallenges(teacherEmail: string): Promise<string[]> {
  const email = teacherEmail.trim().toLowerCase();
  if (!email || !SB_URL || !SB_KEY) return CHALLENGES;
  try {
    const q = new URLSearchParams({
      select: "items",
      teacher_email: `eq.${email}`,
      game_slug: `eq.${CHALLENGE_SLUG}`,
      limit: "1",
    });
    const r = await fetch(`${SB_URL}/rest/v1/game_configs?${q}`, {
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
    });
    if (!r.ok) return CHALLENGES;
    const rows = await r.json().catch(() => null);
    return cleanChallenges(rows?.[0]?.items) ?? CHALLENGES;
  } catch {
    return CHALLENGES;
  }
}

// للوحة المعلمة: قراءة إعدادها هي (بجلستها) وحفظه/حذفه. ترمي عند الفشل
// لتعرض اللوحة رسالة واضحة (مثلاً الجدول غير مشغّل بعد).
export async function fetchOwnChallenges(token: string, email: string): Promise<string[] | null> {
  if (!SB_URL || !SB_KEY) throw new Error("unconfigured");
  const q = new URLSearchParams({
    select: "items",
    teacher_email: `eq.${email.trim().toLowerCase()}`,
    game_slug: `eq.${CHALLENGE_SLUG}`,
    limit: "1",
  });
  const r = await fetch(`${SB_URL}/rest/v1/game_configs?${q}`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${token}` },
  });
  if (!r.ok) throw new Error(String(r.status));
  const rows = await r.json().catch(() => null);
  return cleanChallenges(rows?.[0]?.items);
}

export async function saveOwnChallenges(token: string, email: string, items: string[]): Promise<void> {
  if (!SB_URL || !SB_KEY) throw new Error("unconfigured");
  const clean = cleanChallenges(items);
  if (!clean) throw new Error("invalid");
  const r = await fetch(`${SB_URL}/rest/v1/game_configs?on_conflict=teacher_email,game_slug`, {
    method: "POST",
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({
      teacher_email: email.trim().toLowerCase(),
      game_slug: CHALLENGE_SLUG,
      items: clean,
      updated_at: new Date().toISOString(),
    }),
  });
  if (!r.ok) throw new Error(String(r.status));
}

export async function resetOwnChallenges(token: string, email: string): Promise<void> {
  if (!SB_URL || !SB_KEY) throw new Error("unconfigured");
  const q = new URLSearchParams({
    teacher_email: `eq.${email.trim().toLowerCase()}`,
    game_slug: `eq.${CHALLENGE_SLUG}`,
  });
  const r = await fetch(`${SB_URL}/rest/v1/game_configs?${q}`, {
    method: "DELETE",
    headers: { apikey: SB_KEY, Authorization: `Bearer ${token}` },
  });
  if (!r.ok) throw new Error(String(r.status));
}
