-- Paused students: only changes how they're grouped on the admin Students page.
-- Their portal keeps working. Run once in the Supabase SQL Editor. Safe to run again.
alter table public.students add column if not exists is_paused boolean not null default false;
