create table if not exists public.student_results_4 (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  student_name text not null,
  class_name text not null,
  score integer not null,
  total integer not null default 6,
  q1_answer text, q1_correct boolean,
  q2_answer text, q2_correct boolean,
  q3_answer text, q3_correct boolean,
  q4_answer text, q4_correct boolean,
  q5_answer text, q5_correct boolean,
  q6_answer text, q6_correct boolean
);

-- محاولة واحدة لكل طالب في الصف
create unique index if not exists unique_student_class_4
  on public.student_results_4 (student_name, class_name);

alter table public.student_results_4 enable row level security;

-- الطلاب (anon) يستطيعون الإضافة فقط؛ القراءة عبر Edge Function بمفتاح الخدمة
revoke all on public.student_results_4 from anon, authenticated;
grant insert on public.student_results_4 to anon;

drop policy if exists "allow TIMSS 4 student inserts" on public.student_results_4;
create policy "allow TIMSS 4 student inserts"
  on public.student_results_4
  for insert to anon
  with check (
    score between 0 and 6
    and total = 6
    and class_name = any (array['4/1','4/2','4/3','4/4'])
  );
