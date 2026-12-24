export type Item={title:string;desc:string;href:string;emoji:string;tag?:string};
export const games:Item[]=[
 {title:"لعبة التعارف — إناث",desc:"عجلة تعارف وبطاقة طالبة مع إضافة الصورة واسم الحلقة",href:"/play/taaruf-girls",emoji:"🌸",tag:"جديد"},
 {title:"لعبة التعارف — ذكور",desc:"نفس اللعبة بتصميم أولاد وصياغة مذكرة",href:"/play/taaruf-boys",emoji:"🧢",tag:"جديد"},
 {title:"عجلة التحدي القرآنية",desc:"١٢ تحديًا ممتعًا لأعمار ٤–٧",href:"/play/challenge-wheel",emoji:"🎡"},
 {title:"خريطة كنز جزء عمّ",desc:"أسئلة أكمل الآية من سور جزء عمّ",href:"/play/juz-amma",emoji:"🗺️"},
 {title:"لعبة آداب الشرب",desc:"تذكير بالدرس وأسئلة ممتعة",href:"/play/adab-shurb",emoji:"💧"},
];
export const questions:Item[]=[
 {title:"امتحان جزء عمّ",desc:"١٠ أسئلة: أكمل الآية واختر السورة، برابط خاص باسم الطالب",href:"/exam/juz-amma",emoji:"📖",tag:"امتحان"},
 {title:"امتحان الآداب",desc:"آداب الشرب والنوم — ٨ أسئلة برابط خاص باسم الطالب",href:"/exam/adab",emoji:"💧",tag:"امتحان"},
 {title:"امتحان الحروف والقراءة",desc:"للمبتدئين — ٨ أسئلة برابط خاص باسم الطالب",href:"/exam/letters",emoji:"🔤",tag:"امتحان"},
 {title:"عجلة التحدي القرآنية",desc:"تحديات سريعة للمسابقات",href:"/play/challenge-wheel",emoji:"🏆"},
];
export const examLinks:{slug:string;title:string}[]=[
 {slug:"juz-amma",title:"امتحان جزء عمّ"},
 {slug:"adab",title:"امتحان الآداب — الشرب والنوم"},
 {slug:"letters",title:"امتحان الحروف والقراءة"},
];
export const cards:Item[]=[
 {title:"بطاقة تعارف — إناث",desc:"ترحيب بالطالبات الجدد مع بطاقة للتحميل",href:"/play/taaruf-girls",emoji:"💐"},
 {title:"بطاقة تعارف — ذكور",desc:"ترحيب بالطلاب الجدد مع بطاقة للتحميل",href:"/play/taaruf-boys",emoji:"👑"},
 {title:"نتائج الطلاب",desc:"شوفي نتائج ألعاب طلابك في لوحة المعلمة",href:"/dashboard",emoji:"📜"},
];
export const parties:Item[]=[
 {title:"مسابقات الحفلات",desc:"عجلة التحدي القرآنية جاهزة للعرض",href:"/play/challenge-wheel",emoji:"🎉"},
 {title:"أسئلة جزء عمّ للحفلات",desc:"أكمل الآية واختر السورة",href:"/play/juz-amma",emoji:"🤲"},
];
export const gameLinks:{slug:string;title:string}[]=[
 {slug:"taaruf-girls",title:"لعبة التعارف — إناث"},
 {slug:"taaruf-boys",title:"لعبة التعارف — ذكور"},
 {slug:"challenge-wheel",title:"عجلة التحدي القرآنية"},
 {slug:"juz-amma",title:"خريطة كنز جزء عمّ"},
 {slug:"adab-shurb",title:"لعبة آداب الشرب"},
];
