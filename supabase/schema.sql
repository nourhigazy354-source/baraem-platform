-- منصة براعم إتقان — شغّلي هذا في Supabase SQL Editor
create extension if not exists "pgcrypto";
create table if not exists profiles(id uuid primary key references auth.users(id) on delete cascade,email text,display_name text,role text default 'teacher',created_at timestamptz default now());
create table if not exists games(id uuid primary key default gen_random_uuid(),owner uuid references profiles(id),title text not null,slug text unique,description text,url text,category text default 'game',is_public boolean default true,created_at timestamptz default now());
create table if not exists questions(id uuid primary key default gen_random_uuid(),owner uuid references profiles(id),question text not null,choices jsonb,answer text,category text,created_at timestamptz default now());
create table if not exists cards(id uuid primary key default gen_random_uuid(),owner uuid references profiles(id),title text not null,type text,content jsonb,image_url text,is_public boolean default true,created_at timestamptz default now());
create table if not exists parties(id uuid primary key default gen_random_uuid(),owner uuid references profiles(id),title text not null,student_name text,event_date timestamptz,segments jsonb,created_at timestamptz default now());
alter table profiles enable row level security;
alter table games enable row level security;
alter table questions enable row level security;
alter table cards enable row level security;
alter table parties enable row level security;
-- قراءة عامة للمحتوى المنشور، وكتابة للمالكة فقط
create policy "public read games" on games for select using (is_public);
create policy "public read cards" on cards for select using (is_public);
create policy "owner all games" on games for all using (auth.uid()=owner) with check (auth.uid()=owner);
create policy "owner all questions" on questions for all using (auth.uid()=owner) with check (auth.uid()=owner);
create policy "owner all cards" on cards for all using (auth.uid()=owner) with check (auth.uid()=owner);
create policy "owner all parties" on parties for all using (auth.uid()=owner) with check (auth.uid()=owner);
create policy "own profile" on profiles for all using (auth.uid()=id) with check (auth.uid()=id);
insert into games(title,slug,description,category) values
('لعبة التعارف — إناث','taaruf-girls','عجلة تعارف وبطاقة طالبة','game'),
('لعبة التعارف — ذكور','taaruf-boys','نسخة الذكور','game'),
('عجلة التحدي القرآنية','challenge-wheel','١٢ تحديًا','game'),
('خريطة كنز جزء عمّ','juz-amma-map','٣٧ محطة','game'),
('لعبة آداب الشرب','adab-shurb','٩ أنشطة','game')
on conflict (slug) do nothing;

-- نتائج ألعاب الطلاب: الطالب يلعب من رابطه الخاص، والنتيجة تظهر للمعلمة في لوحتها
create table if not exists results(
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  game_slug text not null,
  score int not null default 0,
  total int not null default 0,
  created_at timestamptz default now()
);
alter table results enable row level security;
drop policy if exists "public insert results" on results;
create policy "public insert results" on results for insert with check (true);
drop policy if exists "public read results" on results;
create policy "public read results" on results for select using (true);

-- إجابات الامتحانات: الطالب يحل من رابطه الخاص، والمعلمة تصحح من لوحتها
alter table results add column if not exists answers jsonb;

-- تعدد المعلمات: كل نتيجة تخص معلمة واحدة، ولوحتها تعرض نتائجها فقط
alter table results add column if not exists teacher_email text;

-- أمان: المعلمة المسجلة تقرأ نتائجها فقط (teacher_email = إيميلها في JWT)،
-- والنتائج القديمة بلا teacher_email لصاحبة المنصة فقط. الإدخال يبقى عامًا للطلاب.
drop policy if exists "public read results" on results;
drop policy if exists "teacher read own results" on results;
create policy "teacher read own results" on results for select to authenticated
  using (teacher_email = (auth.jwt()->>'email')
      or (teacher_email is null and (auth.jwt()->>'email') = 'nourhigazy354@gmail.com'));
-- RLS policy alone is not enough: PostgREST also needs table privileges,
-- otherwise authenticated reads fail with 403 "permission denied".
grant select on results to authenticated;
grant insert on results to anon, authenticated;

-- تصحيح المعلمة: العلامة النهائية وملاحظاتها تبقى محفوظة عند إعادة فتح النتيجة
alter table results add column if not exists grade text;
alter table results add column if not exists teacher_note text;
alter table results add column if not exists corrected_at timestamptz;
drop policy if exists "teacher update own results" on results;
create policy "teacher update own results" on results for update to authenticated
  using (teacher_email = (auth.jwt()->>'email')
      or (teacher_email is null and (auth.jwt()->>'email') = 'nourhigazy354@gmail.com'))
  with check (teacher_email = (auth.jwt()->>'email')
      or (teacher_email is null and (auth.jwt()->>'email') = 'nourhigazy354@gmail.com'));
grant update on results to authenticated;

-- إعدادات ألعاب كل معلمة (تحديات عجلة التحدي الخاصة بها):
-- الطالب يقرأ تحديات معلمته من رابطه t= دون دخول (قراءة عامة لهذا الجدول فقط،
-- محتواه تحديات لعب لا بيانات خاصة)، وكل معلمة تكتب/تعدّل صفها هي فقط.
create table if not exists game_configs(
  teacher_email text not null,
  game_slug text not null,
  items jsonb not null,
  updated_at timestamptz default now(),
  primary key (teacher_email, game_slug)
);
alter table game_configs enable row level security;
drop policy if exists "public read game configs" on game_configs;
create policy "public read game configs" on game_configs for select using (true);
drop policy if exists "teacher write own game configs" on game_configs;
create policy "teacher write own game configs" on game_configs for insert to authenticated
  with check (teacher_email = (auth.jwt()->>'email'));
drop policy if exists "teacher update own game configs" on game_configs;
create policy "teacher update own game configs" on game_configs for update to authenticated
  using (teacher_email = (auth.jwt()->>'email'))
  with check (teacher_email = (auth.jwt()->>'email'));
drop policy if exists "teacher delete own game configs" on game_configs;
create policy "teacher delete own game configs" on game_configs for delete to authenticated
  using (teacher_email = (auth.jwt()->>'email'));
grant select on game_configs to anon, authenticated;
grant insert, update, delete on game_configs to authenticated;

-- عناصر تنشئها المعلمة بنفسها: امتحانات خاصة وحفلات (منشئ الأسئلة/الحفلات).
-- الطالب يقرأ عنصره من رابطه الشخصي دون دخول (قراءة عامة لهذا الجدول فقط،
-- محتواه أسئلة/فقرات حفلة لا بيانات خاصة)، وكل معلمة تكتب/تعدّل عناصرها هي فقط.
create table if not exists teacher_items(
  id uuid primary key default gen_random_uuid(),
  teacher_email text not null,
  kind text not null check (kind in ('exam','party')),
  title text not null,
  payload jsonb not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table teacher_items enable row level security;
drop policy if exists "public read teacher items" on teacher_items;
create policy "public read teacher items" on teacher_items for select using (true);
drop policy if exists "teacher insert own items" on teacher_items;
create policy "teacher insert own items" on teacher_items for insert to authenticated
  with check (teacher_email = (auth.jwt()->>'email'));
drop policy if exists "teacher update own items" on teacher_items;
create policy "teacher update own items" on teacher_items for update to authenticated
  using (teacher_email = (auth.jwt()->>'email'))
  with check (teacher_email = (auth.jwt()->>'email'));
drop policy if exists "teacher delete own items" on teacher_items;
create policy "teacher delete own items" on teacher_items for delete to authenticated
  using (teacher_email = (auth.jwt()->>'email'));
grant select on teacher_items to anon, authenticated;
grant insert, update, delete on teacher_items to authenticated;

-- اسم المعلمة وكنيتها (2026-12-26): تُحفظ في auth user_metadata عند إنشاء
-- الحساب/إعدادات اللوحة، وتُنسخ هنا حتى يعرف الطالب عند أي آنسة هو.
alter table profiles add column if not exists first_name text;
alter table profiles add column if not exists surname text;
alter table profiles add column if not exists updated_at timestamptz default now();
create unique index if not exists profiles_email_unique on profiles (lower(email)) where email is not null;
grant select, insert, update on profiles to authenticated;
drop policy if exists "own profile" on profiles;
create policy "own profile" on profiles for all to authenticated
  using (auth.uid()=id) with check (auth.uid()=id);
-- قراءة عامة للاسم والكنية فقط عبر view، حتى تظهر «الآنسة فلانة» للطالب
-- من رابطه دون كشف بريد المعلمات أو بقية بياناتهن.
create or replace view teacher_names as
  select email, display_name, first_name, surname from profiles;
grant select on teacher_names to anon, authenticated;
-- مزامنة تلقائية من بيانات حساب الدخول إلى profiles عند الإنشاء/التعديل
create or replace function public.sync_teacher_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id,email,display_name,first_name,surname,role,updated_at)
  values (new.id, lower(new.email),
    coalesce(new.raw_user_meta_data->>'teacher_name', new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    nullif(split_part(coalesce(new.raw_user_meta_data->>'teacher_name',''),' ',1),''),
    coalesce(new.raw_user_meta_data->>'teacher_surname', new.raw_user_meta_data->>'family_name'),
    'teacher', now())
  on conflict (id) do update set
    email=excluded.email,
    display_name=coalesce(excluded.display_name, public.profiles.display_name),
    first_name=coalesce(excluded.first_name, public.profiles.first_name),
    surname=coalesce(excluded.surname, public.profiles.surname),
    updated_at=now();
  return new;
end $$;
drop trigger if exists on_auth_user_teacher_profile on auth.users;
create trigger on_auth_user_teacher_profile
  after insert or update of email, raw_user_meta_data on auth.users
  for each row execute function public.sync_teacher_profile();
-- تعبئة المعلمات الموجودات من بيانات حساباتهن
insert into profiles(id,email,display_name,first_name,surname,role,updated_at)
select id, lower(email),
  coalesce(raw_user_meta_data->>'teacher_name', raw_user_meta_data->>'full_name', raw_user_meta_data->>'name'),
  nullif(split_part(coalesce(raw_user_meta_data->>'teacher_name',''),' ',1),''),
  coalesce(raw_user_meta_data->>'teacher_surname', raw_user_meta_data->>'family_name'),
  'teacher', now()
from auth.users
on conflict (id) do update set
  email=excluded.email,
  display_name=coalesce(excluded.display_name, profiles.display_name),
  first_name=coalesce(excluded.first_name, profiles.first_name),
  surname=coalesce(excluded.surname, profiles.surname),
  updated_at=now();
