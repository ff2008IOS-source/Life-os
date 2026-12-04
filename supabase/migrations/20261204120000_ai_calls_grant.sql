-- Reading your own AI request counts (Settings → AI usage) works the same
-- everywhere: owners may read their rows, as row-level security allows.
grant select on public.ai_calls to authenticated;
