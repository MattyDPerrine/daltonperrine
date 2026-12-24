-- ─────────────────────────────────────────────────────────────────────────────
-- Free Game Diagnosis leads + private diagnosis notes
-- Run once in the Supabase SQL Editor. Safe to run again.
-- ─────────────────────────────────────────────────────────────────────────────

-- Leads live in the students table so converting one is a single update.
-- A lead is stored inactive, so their portal link does not work until converted.
alter table public.students add column if not exists is_lead boolean not null default false;
alter table public.students add column if not exists lead_status text;

alter table public.students drop constraint if exists students_lead_status_check;
alter table public.students add constraint students_lead_status_check
  check (lead_status is null or lead_status in
    ('booked', 'diagnosed', 'followed_up', 'became_student', 'passed'));

-- Private diagnosis notes (Zoom AI summaries). Never shown in any student portal.
create table if not exists public.diagnosis_notes (
  id          uuid        primary key default gen_random_uuid(),
  student_id  uuid        not null references public.students(id) on delete cascade,
  title       text        not null,
  call_date   date,
  content     text        not null,
  created_at  timestamptz not null default now()
);

create index if not exists idx_diagnosis_notes_student_date
  on public.diagnosis_notes (student_id, call_date desc);

-- RLS on with no policies: only the server (service role key) can read or write.
alter table public.diagnosis_notes enable row level security;

-- ── Booking form answers (from the Setmore booking form) ─────────────────────
alter table public.students add column if not exists lead_timezone     text;
alter table public.students add column if not exists chess_username    text;
alter table public.students add column if not exists lead_rating       text;
alter table public.students add column if not exists lead_goal         text;
alter table public.students add column if not exists lead_holding_back text;

-- ── Scheduled diagnosis call (stored as Eastern wall-clock time) ─────────────
alter table public.students add column if not exists lead_call_at timestamp;

-- ── "Didn't Show to Diagnosis" status ────────────────────────────────────────
alter table public.students drop constraint if exists students_lead_status_check;
alter table public.students add constraint students_lead_status_check
  check (lead_status is null or lead_status in
    ('booked', 'diagnosed', 'followed_up', 'became_student', 'passed', 'no_show'));
