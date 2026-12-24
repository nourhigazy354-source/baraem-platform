# منصة براعم إتقان 🌿

منصة عربية (RTL) للمعلمة نور: ألعاب، أسئلة ومسابقات، بطاقات، حفلات، ولوحة معلمة.
التقنيات: Next.js + Vercel (استضافة) + Supabase (قاعدة بيانات وتسجيل دخول) + GitHub (الكود).

## ١) إنشاء مستودع GitHub ورفع الكود
1. أنشئي حسابًا على github.com إن لم يكن عندك، ثم New repository باسم `baraem-platform` (عام أو خاص).
2. من مجلد المشروع:
```bash
git init
git add .
git commit -m "منصة براعم إتقان — النسخة الأولى"
git branch -M main
git remote add origin https://github.com/USERNAME/baraem-platform.git
git push -u origin main
```

## ٢) إنشاء مشروع Supabase
1. supabase.com ← New project (الخطة المجانية تكفي للبداية).
2. SQL Editor ← الصقي محتوى `supabase/schema.sql` وشغّليه.
3. Project Settings ← API: انسخي Project URL و anon public key.

## ٣) النشر على Vercel
1. vercel.com ← Add New Project ← استوردي مستودع GitHub.
2. في Environment Variables أضيفي:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy — سيصلك رابط موقعك، وكل دفع (push) جديد إلى GitHub ينشر تلقائيًا.

## التطوير محليًا
```bash
npm install
cp .env.example .env.local   # ثم املئي القيم
npm run dev
```

## تعديل المحتوى
روابط الألعاب والبطاقات في `lib/content.ts` — استبدلي `#` بروابط الألعاب الحالية.
الشعار: ضعي `public/itkan-logo.png` (الشفاف) وعدّلي `components/Header.tsx`.
