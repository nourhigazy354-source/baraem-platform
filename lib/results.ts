import type { AnswerEntry } from "@/lib/games/save-result";

export type { AnswerEntry };

export type ResultRecord = {
  id: string;
  student_name: string;
  game_slug: string;
  score: number;
  total: number;
  created_at: string;
  answers?: AnswerEntry[] | null;
  teacher_email?: string | null;
  grade?: string | null;
  teacher_note?: string | null;
  corrected_at?: string | null;
};

export const isExam = (slug: string) => slug.startsWith("exam-");
export const isTaaruf = (slug: string) => slug === "taaruf-girls" || slug === "taaruf-boys";
