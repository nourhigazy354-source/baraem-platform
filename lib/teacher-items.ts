// عناصر تنشئها المعلمة بنفسها: امتحانات خاصة وحفلات (جدول teacher_items).
// الطالب يفتح رابطه الشخصي دون تسجيل دخول فيقرأ العنصر قراءة عامة،
// وكل معلمة تكتب/تعدّل عناصرها هي فقط (RLS على teacher_email).
// إن لم يُشغَّل الجدول بعد، يرجع الحفظ بخطأ واضح ويُستعمل رابط احتياطي
// يحمل المحتوى مرمّزاً في الرابط نفسه (?d=) حتى يعمل كل شيء نهاية لنهاية.
import { getSession, getTeacher, refreshSession } from "@/lib/session";

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export type CustomQuestion = {
  q: string;
  type: "mcq" | "written";
  choices?: string[]; // للاختيار من متعدد
  answer?: number; // رقم الإجابة الصحيحة
  model?: string; // إجابة نموذجية للمكتوب
};
export type CustomExam = { title: string; emoji: string; qs: CustomQuestion[] };

export type PartySegment = { kind: string; title: string; text: string };
export type Party = { title: string; occasion: string; segments: PartySegment[] };

export type TeacherItem<T> = {
  id: string;
  kind: "exam" | "party";
  title: string;
  payload: T;
  teacher_email: string;
  created_at?: string;
};

// ترميز المحتوى في الرابط (احتياطي قبل تشغيل الجدول): base64url لJSON عربي
export function encodePayload(payload: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function decodePayload<T>(s: string): T | null {
  try {
    const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

async function auth(): Promise<{ token: string; email: string } | null> {
  let session = getSession();
  if (session?.expires_at && Date.now() / 1000 > session.expires_at - 60 && SB_URL && SB_KEY)
    session = (await refreshSession(SB_URL, SB_KEY)) || session;
  const email = getTeacher().email;
  return session?.access_token && email ? { token: session.access_token, email } : null;
}

/** حفظ عنصر جديد للمعلمة المسجلة؛ يرمي عند الفشل (جدول غير مشغّل مثلاً). */
export async function saveTeacherItem<T>(
  kind: "exam" | "party",
  title: string,
  payload: T
): Promise<TeacherItem<T>> {
  if (!SB_URL || !SB_KEY) throw new Error("unconfigured");
  const a = await auth();
  if (!a) throw new Error("session");
  const r = await fetch(`${SB_URL}/rest/v1/teacher_items`, {
    method: "POST",
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${a.token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({ teacher_email: a.email, kind, title, payload }),
  });
  if (!r.ok) throw new Error(String(r.status));
  const rows = await r.json().catch(() => null);
  if (!Array.isArray(rows) || !rows[0]?.id) throw new Error("empty");
  return rows[0] as TeacherItem<T>;
}

/** قراءة عنصر واحد برابط الطالب (دون دخول). null إن لم يوجد/لم يُشغَّل الجدول. */
export async function fetchTeacherItem<T>(id: string): Promise<TeacherItem<T> | null> {
  if (!id || !SB_URL || !SB_KEY) return null;
  try {
    const q = new URLSearchParams({ select: "*", id: `eq.${id}`, limit: "1" });
    const r = await fetch(`${SB_URL}/rest/v1/teacher_items?${q}`, {
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
    });
    if (!r.ok) return null;
    const rows = await r.json().catch(() => null);
    return Array.isArray(rows) && rows[0] ? (rows[0] as TeacherItem<T>) : null;
  } catch {
    return null;
  }
}

/** عناصر المعلمة المسجلة من نوع معين (الأحدث أولاً). ترمي عند الفشل. */
export async function listOwnItems<T>(kind: "exam" | "party"): Promise<TeacherItem<T>[]> {
  if (!SB_URL || !SB_KEY) throw new Error("unconfigured");
  const a = await auth();
  if (!a) throw new Error("session");
  const q = new URLSearchParams({
    select: "*",
    teacher_email: `eq.${a.email}`,
    kind: `eq.${kind}`,
    order: "created_at.desc",
    limit: "50",
  });
  const r = await fetch(`${SB_URL}/rest/v1/teacher_items?${q}`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${a.token}` },
  });
  if (!r.ok) throw new Error(String(r.status));
  const rows = await r.json().catch(() => null);
  return Array.isArray(rows) ? (rows as TeacherItem<T>[]) : [];
}

export async function deleteOwnItem(id: string): Promise<void> {
  if (!SB_URL || !SB_KEY) throw new Error("unconfigured");
  const a = await auth();
  if (!a) throw new Error("session");
  const q = new URLSearchParams({ id: `eq.${id}`, teacher_email: `eq.${a.email}` });
  const r = await fetch(`${SB_URL}/rest/v1/teacher_items?${q}`, {
    method: "DELETE",
    headers: { apikey: SB_KEY, Authorization: `Bearer ${a.token}` },
  });
  if (!r.ok) throw new Error(String(r.status));
}
