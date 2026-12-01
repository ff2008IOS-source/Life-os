-- Remembered devices last 30 days, and at most 3 are kept (phone, iPad and
-- Claude's checks). Remembering a fourth replaces the oldest.
create or replace function public.remember_this_device(p_hash text)
returns timestamptz language plpgsql security definer set search_path='' as $$
declare v_id uuid; v_until timestamptz := now() + interval '30 days';
begin
 if not public.has_registered_session() or auth.jwt()->>'aal' is distinct from 'aal2' then
   raise exception 'two-step verification required' using errcode = '42501';
 end if;
 delete from private.trusted_devices where user_id = auth.uid() and expires_at <= now();
 -- Keep the two newest so this one makes three.
 delete from private.trusted_devices where id in (
   select id from private.trusted_devices where user_id = auth.uid()
   order by created_at desc offset 2);
 insert into private.trusted_devices(user_id, token_hash, expires_at)
   values (auth.uid(), p_hash, v_until) returning id into v_id;
 insert into private.trusted_sessions(session_id, user_id, device_id)
   values (auth.jwt()->>'session_id', auth.uid(), v_id)
   on conflict (session_id) do update set device_id = excluded.device_id;
 return v_until;
end $$;
revoke all on function public.remember_this_device(text) from public, anon;
grant execute on function public.remember_this_device(text) to authenticated;

-- Devices remembered under the old 14-day rule get the full 30 days.
update private.trusted_devices set expires_at = created_at + interval '30 days'
 where expires_at > now() and expires_at < created_at + interval '30 days';
-- Keep each owner's three newest.
delete from private.trusted_devices d where d.id in (
  select id from (select id, row_number() over (partition by user_id order by created_at desc) n
                  from private.trusted_devices) x where x.n > 3);
