-- Birthdays: the owner's and each person's in Growth. Only month and day
-- matter for the birthday takeover; the year (when known) gives the age.
alter table public.contacts add column if not exists birthday date;
alter table public.profiles add column if not exists birthday date;
