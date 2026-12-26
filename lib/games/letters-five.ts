// حروف الألف والباء والجيم والدال والهاء — أنشطة لبنوتة عمر ٤ سنوات
export type LetterItem = {
  letter: string;
  name: string; // اسم الحرف منطوقًا
  word: string;
  wordSay: string; // الكلمة مشكّلة للنطق الواضح
  emoji: string;
  color: string;
};

export const LETTERS_FIVE: LetterItem[] = [
  { letter: "ا", name: "أَلِف", word: "أسد", wordSay: "أَسَد", emoji: "🦁", color: "#f59e0b" },
  { letter: "ب", name: "بَاء", word: "بطة", wordSay: "بَطَّة", emoji: "🦆", color: "#ec4899" },
  { letter: "ج", name: "جِيم", word: "جمل", wordSay: "جَمَل", emoji: "🐪", color: "#14b8a6" },
  { letter: "د", name: "دَال", word: "دجاجة", wordSay: "دَجَاجَة", emoji: "🐔", color: "#8b5cf6" },
  { letter: "هـ", name: "هَاء", word: "هدهد", wordSay: "هُدْهُد", emoji: "🐦", color: "#3b82f6" },
];

// ٤ أنشطة × ٥ حروف = ٢٠ نجمة
export const LETTERS_FIVE_TOTAL = LETTERS_FIVE.length * 4;
