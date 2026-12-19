-- ─────────────────────────────────────────────────────────────────────────────
-- Admin To-Do: Google Doc link per student + "Not needed" dismissals
-- Run once in the Supabase SQL Editor. Safe to run again.
-- ─────────────────────────────────────────────────────────────────────────────

-- Link to the coach's private Google Doc for each student
alter table public.students add column if not exists notes_doc_url text;

-- Reminders marked "Not needed" (e.g. a lesson that didn't need homework)
create table if not exists public.todo_dismissals (
  id          uuid        primary key default gen_random_uuid(),
  student_id  uuid        not null references public.students(id) on delete cascade,
  kind        text        not null,          -- 'homework'
  ref_date    date        not null,          -- the lesson date it refers to
  created_at  timestamptz not null default now(),
  unique (student_id, kind, ref_date)
);

-- RLS on with no policies: only the server (service role key) can read or write.
alter table public.todo_dismissals enable row level security;
