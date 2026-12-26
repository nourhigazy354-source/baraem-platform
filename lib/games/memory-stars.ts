// نجوم الذاكرة — لعبة ذكاء وذاكرة لبنوتات عمر ٩ سنوات (ليست قرآنًا)
// بطاقات ذاكرة ٦ أزواج + تسلسل ٤ (٤-٥ صور) + ما المختلف ٥ + أكملي النمط ٥ = ٢٠ نجمة
export const PAIRS = ["🦋", "🌸", "🍓", "⭐", "🎈", "🐰"];

export const SEQUENCES: string[][] = [
  ["🌸", "🦋", "⭐", "🍓"],
  ["🍓", "🐰", "🎈", "🌸"],
  ["⭐", "🌸", "🐰", "🦋", "🎈"],
  ["🎈", "🍓", "🦋", "🌸", "🐰"],
];
export const SEQ_CHOICES = ["🌸", "🦋", "⭐", "🍓", "🐰", "🎈"];

export type OddQ = { items: string[]; answer: number; hint: string };
export const ODD: OddQ[] = [
  { items: ["🍎", "🍌", "🍇", "🥕", "🍓"], answer: 3, hint: "أربعة منها فواكه" },
  { items: ["🦁", "🐘", "🦒", "🐧", "🦓"], answer: 3, hint: "أربعة منها تعيش في البرية الحارة، وواحد في الثلج" },
  { items: ["✏️", "📚", "🎒", "📐", "🍕"], answer: 4, hint: "أربعة منها أدوات مدرسة" },
  { items: ["☀️", "🌙", "⭐", "🪐", "🐠"], answer: 4, hint: "أربعة منها في السماء" },
  { items: ["🚗", "🚌", "🚲", "✈️", "🚂"], answer: 3, hint: "أربعة منها تمشي على الأرض" },
];

export type PatternQ = { seq: string[]; choices: string[]; answer: number };
export const PATTERNS: PatternQ[] = [
  { seq: ["٢", "٤", "٦", "٨", "؟"], choices: ["٩", "١٠", "١٢"], answer: 1 },
  { seq: ["ا", "ب", "ت", "ث", "؟"], choices: ["ج", "ح", "د"], answer: 0 },
  { seq: ["🌸", "🌸", "⭐", "🌸", "🌸", "؟"], choices: ["🌸", "⭐", "🦋"], answer: 1 },
  { seq: ["٥", "١٠", "١٥", "؟"], choices: ["١٨", "٢٥", "٢٠"], answer: 2 },
  { seq: ["🦋", "🌸", "🎈", "🦋", "🌸", "؟"], choices: ["🎈", "🦋", "🌸"], answer: 0 },
];

export const MEMORY_TOTAL = 20;
