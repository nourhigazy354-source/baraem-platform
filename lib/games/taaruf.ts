// بيانات لعبة التعارف الكاملة: عجلة 14 سؤالاً بصورة مطابقة لكل سؤال،
// «هذا أم هذا؟» وبالونات مفاجآت. الصياغة المؤنثة والمذكرة منفصلتان تماماً.
export type TaarufQuestion = { emoji: string; f: string; m: string; en: string };

export const TAARUF_QUESTIONS: TaarufQuestion[] = [
  { emoji: "🪪", f: "مَا اسْمُكِ وَكُنْيَتُكِ؟", m: "مَا اسْمُكَ وَكُنْيَتُكَ؟", en: "What is your name and surname?" },
  { emoji: "🎂", f: "كَمْ عُمْرُكِ؟", m: "كَمْ عُمْرُكَ؟", en: "How old are you?" },
  { emoji: "🌍", f: "مِنْ أَيْنَ أَنْتِ؟", m: "مِنْ أَيْنَ أَنْتَ؟", en: "Where are you from?" },
  { emoji: "🍓", f: "مَا طَعَامُكِ الْمُفَضَّلُ؟", m: "مَا طَعَامُكَ الْمُفَضَّلُ؟", en: "What is your favourite food?" },
  { emoji: "🌈", f: "مَا لَوْنُكِ الْمُفَضَّلُ؟", m: "مَا لَوْنُكَ الْمُفَضَّلُ؟", en: "What is your favourite colour?" },
  { emoji: "📖", f: "مَا سُورَتُكِ الْمُفَضَّلَةُ؟", m: "مَا سُورَتُكَ الْمُفَضَّلَةُ؟", en: "What is your favourite surah?" },
  { emoji: "🧸", f: "مَا لُعْبَتُكِ الْمُفَضَّلَةُ؟", m: "مَا لُعْبَتُكَ الْمُفَضَّلَةُ؟", en: "What is your favourite toy?" },
  { emoji: "🎨", f: "مَا أَكْثَرُ رَسْمَةٍ تُحِبِّينَ أَنْ تَرْسُمِيهَا؟", m: "مَا أَكْثَرُ رَسْمَةٍ تُحِبُّ أَنْ تَرْسُمَهَا؟", en: "What do you most like to draw?" },
  { emoji: "🐰", f: "مَا حَيَوَانُكِ الْمُفَضَّلُ؟", m: "مَا حَيَوَانُكَ الْمُفَضَّلُ؟", en: "What is your favourite animal?" },
  { emoji: "👩‍🏫", f: "مَنْ مُعَلِّمَتُكِ؟", m: "مَنْ مُعَلِّمَتُكَ؟", en: "Who is your teacher?" },
  { emoji: "🍎", f: "مَا فَاكِهَتُكِ الْمُفَضَّلَةُ؟", m: "مَا فَاكِهَتُكَ الْمُفَضَّلَةُ؟", en: "What is your favourite fruit?" },
  { emoji: "🌦️", f: "مَا فَصْلُكِ الْمُفَضَّلُ؟", m: "مَا فَصْلُكَ الْمُفَضَّلُ؟", en: "What is your favourite season?" },
  { emoji: "⚽", f: "مَا هِوَايَتُكِ الْمُفَضَّلَةُ؟", m: "مَا هِوَايَتُكَ الْمُفَضَّلَةُ؟", en: "What is your favourite hobby?" },
  { emoji: "🚀", f: "مَاذَا تُحِبِّينَ أَنْ تُصْبِحِي عِنْدَمَا تَكْبَرِينَ؟", m: "مَاذَا تُحِبُّ أَنْ تُصْبِحَ عِنْدَمَا تَكْبَرُ؟", en: "What do you want to be when you grow up?" },
];

export type ThisOrThatPair = { a: { emoji: string; ar: string; en: string }; b: { emoji: string; ar: string; en: string } };

export const THIS_OR_THAT: ThisOrThatPair[] = [
  { a: { emoji: "🍎", ar: "تُفَّاح", en: "Apple" }, b: { emoji: "🍌", ar: "مَوْز", en: "Banana" } },
  { a: { emoji: "🌞", ar: "النَّهَار", en: "Day" }, b: { emoji: "🌙", ar: "اللَّيْل", en: "Night" } },
  { a: { emoji: "🐱", ar: "قِطَّة", en: "Cat" }, b: { emoji: "🐰", ar: "أَرْنَب", en: "Rabbit" } },
  { a: { emoji: "📖", ar: "الْقِرَاءَة", en: "Reading" }, b: { emoji: "🎨", ar: "الرَّسْم", en: "Drawing" } },
  { a: { emoji: "⚽", ar: "الْكُرَة", en: "Ball" }, b: { emoji: "🧸", ar: "الدُّمْيَة", en: "Teddy" } },
  { a: { emoji: "🍓", ar: "فَرَاوِلَة", en: "Strawberry" }, b: { emoji: "🍇", ar: "عِنَب", en: "Grapes" } },
  { a: { emoji: "🌸", ar: "الْوَرْدِيّ", en: "Pink" }, b: { emoji: "💙", ar: "الْأَزْرَق", en: "Blue" } },
  { a: { emoji: "🏖️", ar: "الْبَحْر", en: "Sea" }, b: { emoji: "🌳", ar: "الْحَدِيقَة", en: "Garden" } },
];

export type BalloonSurprise = { emoji: string; f: string; m: string; en: string };

export const BALLOON_SURPRISES: BalloonSurprise[] = [
  { emoji: "⭐", f: "أَنْتِ نَجْمَةٌ رَائِعَةٌ!", m: "أَنْتَ نَجْمٌ رَائِعٌ!", en: "You are a wonderful star!" },
  { emoji: "❤️", f: "قَلْبٌ كَبِيرٌ لَكِ!", m: "قَلْبٌ كَبِيرٌ لَكَ!", en: "A big heart for you!" },
  { emoji: "🌸", f: "أَنْتِ وَرْدَةُ حَلْقَتِنَا!", m: "أَنْتَ وَرْدَةُ حَلْقَتِنَا!", en: "You are the flower of our circle!" },
  { emoji: "👑", f: "أَنْتِ بَطَلَةُ الْقُرْآنِ!", m: "أَنْتَ بَطَلُ الْقُرْآنِ!", en: "You are a Qur'an champion!" },
  { emoji: "🦋", f: "فَرَاشَةٌ جَمِيلَةٌ مِثْلُكِ!", m: "فَرَاشَةٌ جَمِيلَةٌ مِثْلُكَ!", en: "A beautiful butterfly, just like you!" },
  { emoji: "🎈", f: "أَهْلًا وَسَهْلًا بِكِ فِي حَلْقَتِنَا!", m: "أَهْلًا وَسَهْلًا بِكَ فِي حَلْقَتِنَا!", en: "Welcome to our circle!" },
];

export const TAARUF_TOTAL = TAARUF_QUESTIONS.length + THIS_OR_THAT.length + BALLOON_SURPRISES.length;
