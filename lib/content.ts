export type Item={id:string;title:string;desc:string;href:string;emoji:string;tag?:string};
export const games:Item[]=[
 {id:"taaruf-girls",title:"لعبة التعارف — إناث",desc:"عجلة تعارف ١٤ سؤالًا، هذا أم هذا؟، بالونات مفاجآت وبطاقة طالبة بالصورة",href:"/play/taaruf-girls",emoji:"🌸",tag:"new"},
 {id:"taaruf-boys",title:"لعبة التعارف — ذكور",desc:"عجلة تعارف ١٤ سؤالًا، هذا أم هذا؟، بالونات مفاجآت وبطاقة طالب بالصورة",href:"/play/taaruf-boys",emoji:"🧢",tag:"new"},
 {id:"challenge-wheel",title:"عجلة التحدي القرآنية",desc:"١٢ تحديًا ممتعًا لأعمار ٤–٧",href:"/play/challenge-wheel",emoji:"🎡"},
 {id:"juz-amma",title:"خريطة كنز جزء عمّ",desc:"٣٧ محطة سورة من الناس إلى النبأ، تقدم محفوظ وشهادة عند الكنز",href:"/play/juz-amma",emoji:"🗺️"},
 {id:"adab-shurb",title:"لعبة آداب الشرب",desc:"تذكير بالدرس و٩ أنشطة متنوعة: ترتيب ومطابقة وصح/خطأ ونشاط حركي",href:"/play/adab-shurb",emoji:"💧"},
 {id:"letters-five",title:"حروف الألف والباء والجيم والدال والهاء",desc:"أنشطة ممتعة لبنوتة ٤ سنوات: اسمعي الحرف، اختاريه، طابقي الصورة وفرقعي البالون — ا ب ج د هـ",href:"/play/letters-five",emoji:"🔤",tag:"new"},
 {id:"words-garden",title:"حديقة الكلمات",desc:"لعبة لغة لبنوتات ٩ سنوات: معنى الكلمة وضدها وجمعها وترتيب الجملة — بصوت ونجوم وشهادة",href:"/play/words-garden",emoji:"🌷",tag:"new"},
 {id:"memory-stars",title:"نجوم الذاكرة",desc:"لعبة ذكاء وذاكرة لبنوتات ٩ سنوات: بطاقات ذاكرة وتسلسل وما المختلف وأنماط — بصوت ونجوم وشهادة",href:"/play/memory-stars",emoji:"🧠",tag:"new"},
 {id:"fetch-race",title:"سباق الإحضار",desc:"لعبة صفية بقيادة المعلمة: تظهر صورة شيء من البيت والأسرع في إحضاره يفوز بنجمة — مؤقت ولوحة نجوم",href:"/play/fetch-race",emoji:"🏃",tag:"new"},
 {id:"fatha-sukun",title:"الفتحة مع السكون",desc:"قارئ يقرأ وهي تردد، بطاقات ناطقة، صيد السكون وبالونات كلمات — ٦ مستويات قصيرة لعمر ٤ سنوات",href:"/play/fatha-sukun",emoji:"🎈",tag:"new"},
];
export const questions:Item[]=[
 {id:"q-juz-amma",title:"امتحان جزء عمّ",desc:"١٠ أسئلة: أكمل الآية واختر السورة، برابط خاص باسم الطالب",href:"/exam/juz-amma",emoji:"📖",tag:"exam"},
 {id:"q-adab",title:"امتحان الآداب",desc:"آداب الشرب والنوم — ٨ أسئلة برابط خاص باسم الطالب",href:"/exam/adab",emoji:"💧",tag:"exam"},
 {id:"q-letters",title:"امتحان الحروف والقراءة",desc:"للمبتدئين — ٨ أسئلة برابط خاص باسم الطالب",href:"/exam/letters",emoji:"🔤",tag:"exam"},
 {id:"q-challenge",title:"عجلة التحدي القرآنية",desc:"تحديات سريعة للمسابقات",href:"/play/challenge-wheel",emoji:"🏆"},
];
export const examLinks:{slug:string;title:string}[]=[
 {slug:"juz-amma",title:"امتحان جزء عمّ"},
 {slug:"adab",title:"امتحان الآداب — الشرب والنوم"},
 {slug:"letters",title:"امتحان الحروف والقراءة"},
];
export const cards:Item[]=[
 {id:"card-taaruf-girls",title:"بطاقة تعارف — إناث",desc:"لعبة تعارف كاملة تنتهي ببطاقة طالبة للتحميل",href:"/play/taaruf-girls",emoji:"💐"},
 {id:"card-taaruf-boys",title:"بطاقة تعارف — ذكور",desc:"لعبة تعارف كاملة تنتهي ببطاقة طالب للتحميل",href:"/play/taaruf-boys",emoji:"👑"},
 {id:"card-results",title:"نتائج الطلاب",desc:"شوفي نتائج ألعاب طلابك في لوحة المعلمة",href:"/dashboard",emoji:"📜"},
];
export const parties:Item[]=[
 {id:"party-challenge",title:"مسابقات الحفلات",desc:"عجلة التحدي القرآنية جاهزة للعرض",href:"/play/challenge-wheel",emoji:"🎉"},
 {id:"party-juz",title:"خريطة كنز جزء عمّ للحفلات",desc:"خريطة ٣٧ محطة سورة حتى الكنز والشهادة",href:"/play/juz-amma",emoji:"🤲"},
];
export const gameLinks:{slug:string;title:string}[]=[
 {slug:"taaruf-girls",title:"لعبة التعارف — إناث"},
 {slug:"taaruf-boys",title:"لعبة التعارف — ذكور"},
 {slug:"challenge-wheel",title:"عجلة التحدي القرآنية"},
 {slug:"juz-amma",title:"خريطة كنز جزء عمّ"},
 {slug:"adab-shurb",title:"لعبة آداب الشرب"},
 {slug:"fatha-sukun",title:"الفتحة مع السكون"},
 {slug:"letters-five",title:"حروف الألف والباء والجيم والدال والهاء"},
 {slug:"words-garden",title:"حديقة الكلمات"},
 {slug:"memory-stars",title:"نجوم الذاكرة"},
 {slug:"fetch-race",title:"سباق الإحضار"},
];
