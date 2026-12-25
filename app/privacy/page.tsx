import type {Metadata} from "next";
import Link from "next/link";

export const metadata:Metadata={
  title:"سياسة الخصوصية — منصة براعم إتقان",
  description:"سياسة خصوصية منصة براعم إتقان: ما البيانات التي نجمعها ولماذا، وكيف نحميها.",
};

const section:React.CSSProperties={marginTop:28};
const h2:React.CSSProperties={color:"#0f766e",fontSize:23,margin:"0 0 8px"};
const p:React.CSSProperties={color:"#3d3325",fontSize:17,lineHeight:2,margin:"6px 0"};

export default function Privacy(){
  return <main className="wrap" style={{maxWidth:820,paddingTop:40}} dir="rtl" lang="ar">
    <div style={{background:"#fff",border:"2px solid #f0d9a8",borderRadius:28,padding:"36px 30px",boxShadow:"0 12px 32px #00000014"}}>
      <div style={{textAlign:"center"}}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/itkan-logo.png" alt="إتقان للتعليم والتنمية" style={{height:84,objectFit:"contain"}}/>
        <h1 style={{color:"#0f766e",margin:"10px 0 4px",fontSize:32}}>سياسة الخصوصية</h1>
        <p className="sub" style={{margin:0}}>منصة براعم إتقان 🌿</p>
      </div>

      <section style={section}>
        <h2 style={h2}>من نحن؟</h2>
        <p style={p}>منصة براعم إتقان منصة تعليمية تساعد معلمات القرآن الكريم على إرسال ألعاب وامتحانات
        لطلابهن بروابط خاصة، ومتابعة نتائجهم من لوحة المعلمة. هذه الصفحة تشرح ببساطة ما البيانات
        التي نجمعها ولماذا.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>ما البيانات التي نجمعها؟</h2>
        <p style={p}><strong>بيانات المعلمة:</strong> الاسم والبريد الإلكتروني، عند تسجيل الدخول
        برابط يُرسل إلى البريد أو بالمتابعة باستخدام Google. عند الدخول بحساب Google نستلم الاسم
        والبريد الإلكتروني فقط من أجل إنشاء الحساب وتسجيل الدخول.</p>
        <p style={p}><strong>بيانات الطالب:</strong> اسم الطالب كما تكتبه معلمته، ونتيجته في اللعبة
        أو الامتحان (العلامة والإجابات)، وتاريخ الإرسال. الطالب لا يسجّل دخولًا ولا ينشئ حسابًا،
        بل يفتح رابطه الخاص فقط.</p>
        <p style={p}>لا نجمع كلمات مرور، ولا أرقام هواتف، ولا صورًا للطلاب، ولا بيانات موقع.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>لماذا نستخدم هذه البيانات؟</h2>
        <p style={p}>نستخدمها فقط لتشغيل المنصة: تسجيل دخول المعلمة إلى قسمها الخاص، وإيصال نتيجة
        كل طالب إلى لوحة معلمته وحدها لتتمكن من متابعته وتصحيح امتحانه. كل معلمة ترى طلابها
        ونتائجهم فقط، ولا ترى بيانات معلمة أخرى.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>لا نبيع بياناتك</h2>
        <p style={p}>لا نبيع البيانات الشخصية ولا نؤجّرها ولا نشاركها مع أي طرف ثالث لأغراض
        إعلانية أو تسويقية. تُحفظ البيانات في قاعدة بيانات المنصة (Supabase) وتُستخدم ضمن الخدمة فقط.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>حذف البيانات</h2>
        <p style={p}>يمكن لأي معلمة أن تطلب حذف حسابها وبياناتها ونتائج طلابها في أي وقت
        بمراسلتنا على البريد أدناه، وسنحذفها.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>تواصلي معنا</h2>
        <p style={p}>لأي سؤال عن الخصوصية أو طلب حذف البيانات، راسلينا على:{" "}
          <a href="mailto:nourhigazy354@gmail.com" dir="ltr" style={{color:"#0f766e",fontWeight:700}}>nourhigazy354@gmail.com</a>
        </p>
      </section>

      <p style={{textAlign:"center",marginTop:36}}>
        <Link href="/login" className="btn">تسجيل دخول المعلمة</Link>
      </p>
    </div>
    <footer>منصة براعم إتقان — إعداد المعلمة نور 🌿</footer>
  </main>;
}
