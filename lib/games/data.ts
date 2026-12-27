// بيانات عجلة التحدي. آداب الشرب في lib/games/adab-shurb.ts وخريطة كنز جزء عمّ في lib/games/juz-amma.ts.
export type Q = { q: string; choices: string[]; answer: number };

export const CHALLENGES = [
  "اِقْرَأْ سُورَةَ الْإِخْلَاصِ",
  "قُلْ بِسْمِ اللهِ بِصَوْتٍ جَمِيلٍ",
  "عُدَّ مِنْ وَاحِدٍ إِلَى عَشَرَةٍ",
  "اِقْرَأْ سُورَةَ الْفَلَقِ",
  "قُلْ الْحَمْدُ لِلَّهِ ثَلَاثَ مَرَّاتٍ",
  "اِقْرَأْ سُورَةَ النَّاسِ",
  "قُلْ سُبْحَانَ اللهِ وَبِحَمْدِهِ",
  "اِقْرَأْ سُورَةَ الْكَوْثَرِ",
  "اِذْكُرْ آدَابَ الشُّرْبِ",
  "اِقْرَأْ سُورَةَ الْعَصْرِ",
  "قُلْ أَسْتَغْفِرُ اللهَ الْعَظِيمَ",
  "اِبْتَسِمْ وَقُلْ أَنَا بَطَلُ الْقُرْآنِ",
];

export const GAME_SLUGS = ["taaruf-girls", "taaruf-boys", "challenge-wheel", "juz-amma", "adab-shurb", "fatha-sukun", "letters-five", "words-garden", "memory-stars", "fetch-race"] as const;
