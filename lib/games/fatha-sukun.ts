// درس «الفتحة مع السكون» — الكلمات حرفياً من صفحة الكتاب (صورة 2026-12-25).
export const FATHA_WORDS = [
  "مَنْ", "هَلْ", "قَدْ", "عَنْ", "لَنْ", "سَلْ", "كَمْ", "بَلْ",
];
export const FATHA_EXERCISE = [
  "عَنْهُ", "عَنْكَ", "كَيْفَ", "أَنْتَ", "فَوْقَ",
  "يَدْفَعُ", "يَدْمَعُ", "يَذْهَبُ", "يَرْقَعُ",
  "أَلْعَبُ", "أَشْرَبُ", "أَكْتُبُ", "أَفْهَمُ",
  "يَأْمُرُ", "يَأْمَنُ", "يَأْفِكُ", "يَأْنَفُ",
  "نَبْدَأُ", "نَقْرَأُ", "نَهْدَأُ", "نَبْرَأُ",
  "يَخْبَأُ", "يَفْتَأُ", "يَنْشَأُ", "يَلْجَأُ",
];
export const FATHA_SENTENCES = ["عَمَلُكَ يَرْفَعُكَ", "وَكَسَلُكَ يَخْفِضُكَ"];

// مستويات قصيرة لعمر ٤ سنوات حتى لا تتعب الطالبة
export const FATHA_LEVELS = [
  { id: "repeat", words: FATHA_WORDS }, // اسمعي ورددي: ٨
  { id: "cards", words: ["عَنْهُ", "عَنْكَ", "كَيْفَ", "أَنْتَ", "فَوْقَ", "يَدْفَعُ", "يَدْمَعُ", "يَذْهَبُ"] }, // بطاقات: ٨
  { id: "choose", words: ["يَرْقَعُ", "أَلْعَبُ", "أَشْرَبُ", "أَكْتُبُ", "أَفْهَمُ", "يَأْمُرُ"] }, // اسمعي واختاري: ٦
  { id: "hunt", words: ["يَأْمَنُ", "يَأْفِكُ", "يَأْنَفُ", "نَبْدَأُ", "نَقْرَأُ", "نَهْدَأُ"] }, // صيد السكون: ٦
  { id: "balloons", words: ["نَبْرَأُ", "يَخْبَأُ", "يَفْتَأُ", "يَنْشَأُ", "يَلْجَأُ"] }, // بالونات: ٥
  { id: "golden", words: FATHA_SENTENCES }, // الجملة الذهبية: ٢
] as const;

export const FATHA_TOTAL = FATHA_LEVELS.reduce((s, l) => s + l.words.length, 0); // ٣٥ نجمة

// ملفات صوت حقيقية لكل كلمة/جملة (قارئة عربية واضحة بطيئة) — لا اعتماد على صوت الجهاز
const ALL_WORDS = [...FATHA_WORDS, ...FATHA_EXERCISE, ...FATHA_SENTENCES];
export const FATHA_AUDIO: Record<string, string> = Object.fromEntries(
  ALL_WORDS.map((w, i) => [w, `/audio/fatha-sukun/w${String(i + 1).padStart(2, "0")}.mp3`]),
);

/** تقسيم الكلمة إلى حروف بحركاتها (كل حرف مع تشكيله) لصيد السكون. */
export function letterClusters(word: string): { text: string; sakin: boolean }[] {
  const clusters: { text: string; sakin: boolean }[] = [];
  for (const ch of word) {
    const code = ch.codePointAt(0) || 0;
    const isMark = code >= 0x064b && code <= 0x0652; // تنوين وفتحة وضمة وكسرة وشدة وسكون
    if (isMark && clusters.length) {
      clusters[clusters.length - 1].text += ch;
      if (code === 0x0652) clusters[clusters.length - 1].sakin = true;
    } else {
      clusters.push({ text: ch, sakin: false });
    }
  }
  return clusters;
}
