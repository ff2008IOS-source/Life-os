-- Some coursework has nothing to submit in Canvas (research participation,
-- readings, in-class work). The owner can mark it done; Canvas never
-- overwrites this, and it doesn't create a mark.
alter table public.assessments add column if not exists owner_completed_at timestamptz;
