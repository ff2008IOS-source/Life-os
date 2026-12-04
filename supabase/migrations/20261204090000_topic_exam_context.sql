-- Study context: which exam a topic belongs to, and which exam (and which
-- topics) a study session was for. All optional; a topic with no exam is
-- matched from its title and notes ("Exam 2", "Midterm 2", "mt 2").
-- No foreign key on the topic's link: topics -> assessments -> tasks ->
-- topics would be a cycle the export restore can't order. A link to an
-- assessment that no longer exists is simply ignored when reading.
alter table public.study_topics add column if not exists assessment_id uuid;
create index if not exists study_topics_assessment on public.study_topics(user_id, assessment_id);

alter table public.study_sessions add column if not exists assessment_id uuid;
alter table public.study_sessions drop constraint if exists study_sessions_assessment_fk;
alter table public.study_sessions add constraint study_sessions_assessment_fk
  foreign key (user_id, assessment_id) references public.assessments(user_id, id)
  on delete set null (assessment_id);
-- Every topic covered in the session (topic_id stays the main one).
alter table public.study_sessions add column if not exists topic_ids uuid[] not null default '{}';
alter table public.study_sessions drop constraint if exists study_sessions_topic_ids_size;
alter table public.study_sessions add constraint study_sessions_topic_ids_size check (cardinality(topic_ids) <= 30);
-- Rollback:
--   alter table public.study_sessions drop column if exists topic_ids, drop column if exists assessment_id;
--   alter table public.study_topics drop column if exists assessment_id;
