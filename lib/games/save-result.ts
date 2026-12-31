// حفظ نتيجة اللعبة في Supabase مع إعادة محاولة، ودون إسقاط بريد المعلمة بصمت:
// إذا فشل الإرسال بعد كل المحاولات تُحفظ النتيجة في قائمة انتظار محلية
// وتُعاد محاولتها عند فتح أي لعبة لاحقاً أو بالضغط على زر إعادة الإرسال.
const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const QUEUE_KEY = "baraem-pending-results";

export type AnswerEntry = {
  q: string;
  given: string;
  correct: string;
  type?: string;
  section?: string;
};
export type ResultRow = {
  student_name: string;
  game_slug: string;
  score: number;
  total: number;
  teacher_email?: string;
  answers?: AnswerEntry[];
};
export type SaveOutcome = "saved" | "queued";

async function postOnce(row: ResultRow): Promise<boolean> {
  if (!SB_URL || !SB_KEY) return false;
  try {
    const r = await fetch(`${SB_URL}/rest/v1/results`, {
      method: "POST",
      headers: {
        apikey: SB_KEY,
        Authorization: `Bearer ${SB_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(row),
    });
    return r.ok;
  } catch {
    return false;
  }
}

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

async function postWithRetry(row: ResultRow, attempts = 3): Promise<boolean> {
  for (let i = 0; i < attempts; i++) {
    if (await postOnce(row)) return true;
    if (i < attempts - 1) await sleep(700 * (i + 1));
  }
  return false;
}

function readQueue(): ResultRow[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}
function writeQueue(rows: ResultRow[]) {
  try {
    if (rows.length) localStorage.setItem(QUEUE_KEY, JSON.stringify(rows.slice(-20)));
    else localStorage.removeItem(QUEUE_KEY);
  } catch {
    /* التخزين المحلي غير متاح — لا شيء آخر يمكن فعله */
  }
}

export async function saveResult(
  student_name: string,
  game_slug: string,
  score: number,
  total: number,
  teacher_email: string,
  answers?: AnswerEntry[]
): Promise<SaveOutcome> {
  const cappedScore = total > 0 ? Math.min(Math.max(score, 0), total) : score;
  const row: ResultRow = { student_name, game_slug, score: cappedScore, total };
  if (teacher_email) row.teacher_email = teacher_email;
  if (answers && answers.length) row.answers = answers;
  if (await postWithRetry(row)) return "saved";
  // لا نحذف teacher_email ولا نعيد الإرسال بدونه: النتيجة تبقى باسم معلمتها
  // في قائمة الانتظار حتى ينجح الإرسال كما هو.
  writeQueue([...readQueue(), row]);
  return "queued";
}

/** إعادة إرسال النتائج المنتظرة؛ تُستدعى عند فتح صفحة لعب. */
export async function flushPendingResults(): Promise<void> {
  const queue = readQueue();
  if (!queue.length) return;
  const remaining: ResultRow[] = [];
  for (const row of queue) {
    if (!(await postWithRetry(row, 2))) remaining.push(row);
  }
  writeQueue(remaining);
}

export function pendingCount(): number {
  return readQueue().length;
}
