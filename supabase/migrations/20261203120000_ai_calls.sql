-- One row per request Life OS sends to an AI service, so the owner can see
-- how many they use each day and where each one goes. No prompt or reply
-- text is stored here.
create table if not exists public.ai_calls(
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  called_at timestamptz not null default now(),
  feature text not null check (feature in ('weekly_review','ask','people_research','people_chat','study_topics','mark_reader')),
  provider text not null check (provider in ('gemini','groq')),
  ok boolean not null
);
create index if not exists ai_calls_user_time on public.ai_calls(user_id, called_at desc);
alter table public.ai_calls enable row level security;
drop policy if exists ai_calls_owner_read on public.ai_calls;
create policy ai_calls_owner_read on public.ai_calls for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.ai_calls from anon, authenticated;
