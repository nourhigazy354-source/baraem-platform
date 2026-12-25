// بيانات لعبة آداب الشرب الكاملة: تذكير بالدرس + ٩ أنشطة متنوعة لأعمار ٤–٧.
// نص الدرس عربي مشكّل دائماً (درس عربي)، وواجهة اللعبة تتبع لغة الموقع.

export const ADAB_TOTAL = 9;

export type LessonCard = { emoji: string; text: string };

export const ADAB_LESSON: LessonCard[] = [
  { emoji: "🤲", text: "أَقُولُ بِسْمِ اللهِ قَبْلَ أَنْ أَشْرَبَ" },
  { emoji: "✋", text: "أُمْسِكُ الْكُوبَ بِيَدِي الْيُمْنَى" },
  { emoji: "🪑", text: "أَجْلِسُ وَأَشْرَبُ بِهُدُوءٍ" },
  { emoji: "💧", text: "أَشْرَبُ الْمَاءَ عَلَى ثَلَاثِ دُفَعَاتٍ" },
  { emoji: "🌸", text: "أَقُولُ الْحَمْدُ لِلَّهِ بَعْدَ أَنْ أَشْرَبَ" },
  { emoji: "👴👧", text: "أُقَدِّمُ الْمَاءَ لِلْكَبِيرِ وَالصَّغِيرِ مَعًا" },
];

export type Choice = { text: string; emoji?: string };

export type Activity =
  | { kind: "choice" | "complete" | "scenario" | "picture"; prompt: string; choices: Choice[]; answer: number }
  | { kind: "truefalse"; prompt: string; answer: boolean }
  | { kind: "order"; prompt: string; steps: string[]; shuffled: number[] }
  | { kind: "match"; prompt: string; pairs: { left: string; right: string }[]; shuffledRight: number[] }
  | { kind: "movement"; prompt: string };

export const ADAB_ACTIVITIES: Activity[] = [
  {
    kind: "choice",
    prompt: "مَاذَا أَقُولُ قَبْلَ أَنْ أَشْرَبَ الْمَاءَ؟",
    choices: [{ text: "بِسْمِ اللهِ" }, { text: "الْحَمْدُ لِلَّهِ" }, { text: "السَّلَامُ عَلَيْكُمْ" }],
    answer: 0,
  },
  {
    kind: "truefalse",
    prompt: "أَشْرَبُ الْمَاءَ وَأَنَا أَجْرِي وَأَلْعَبُ",
    answer: false,
  },
  {
    kind: "order",
    prompt: "رَتِّبْ خُطُوَاتِ الشُّرْبِ بِالضَّغْطِ عَلَيْهَا بِالتَّرْتِيبِ",
    steps: [
      "أَقُولُ بِسْمِ اللهِ",
      "أُمْسِكُ الْكُوبَ بِيَدِي الْيُمْنَى",
      "أَشْرَبُ ثَلَاثَ دُفَعَاتٍ",
      "أَقُولُ الْحَمْدُ لِلَّهِ",
    ],
    shuffled: [2, 0, 3, 1],
  },
  {
    kind: "picture",
    prompt: "أَيُّ صُورَةٍ صَحِيحَةٌ؟",
    choices: [
      { emoji: "🏃", text: "أَجْرِي وَأَشْرَبُ" },
      { emoji: "🪑", text: "أَجْلِسُ وَأَشْرَبُ بِهُدُوءٍ" },
    ],
    answer: 1,
  },
  {
    kind: "match",
    prompt: "طَابِقْ كُلَّ كَلِمَةٍ مَعَ صَدِيقَتِهَا",
    pairs: [
      { left: "قَبْلَ الشُّرْبِ", right: "بِسْمِ اللهِ" },
      { left: "بَعْدَ الشُّرْبِ", right: "الْحَمْدُ لِلَّهِ" },
      { left: "أَشْرَبُ بِـ", right: "يَدِي الْيُمْنَى" },
    ],
    shuffledRight: [1, 2, 0],
  },
  {
    // تصحيح نور الثابت: «الكبير والصغير معاً» هي الإجابة الصحيحة
    kind: "scenario",
    prompt: "مَعَكَ مَاءٌ، وَبِجَانِبِكَ كَبِيرٌ وَصَغِيرٌ عَطْشَانَانِ، لِمَنْ تُقَدِّمُ الْمَاءَ؟",
    choices: [
      { text: "لِنَفْسِي أَوَّلًا" },
      { text: "لِلْكَبِيرِ وَالصَّغِيرِ مَعًا" },
      { text: "لَا أُقَدِّمُهُ لِأَحَدٍ" },
    ],
    answer: 1,
  },
  {
    kind: "complete",
    prompt: "أَكْمِلْ: أَشْرَبُ الْمَاءَ عَلَى ______ دُفَعَاتٍ",
    choices: [{ text: "وَاحِدَةٍ" }, { text: "عَشْرِ" }, { text: "ثَلَاثِ" }],
    answer: 2,
  },
  {
    kind: "movement",
    prompt: "قَلِّدْ مَعِي: اِمْسِكْ كُوبًا وَهْمِيًّا بِيَدِكَ الْيُمْنَى، قُلْ بِسْمِ اللهِ، وَاشْرَبْ ثَلَاثَ دُفَعَاتٍ بِهُدُوءٍ، ثُمَّ قُلِ الْحَمْدُ لِلَّهِ",
  },
  {
    kind: "choice",
    prompt: "مَاذَا أَقُولُ بَعْدَ أَنْ أَشْرَبَ؟",
    choices: [{ text: "بِسْمِ اللهِ" }, { text: "الْحَمْدُ لِلَّهِ" }, { text: "أَسْتَغْفِرُ اللهَ" }],
    answer: 1,
  },
];
