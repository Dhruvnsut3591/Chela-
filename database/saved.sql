-- What is in Chela's Supabase database. Already run on 24 December 2026.
-- This file is only a copy to read. It is not in a "supabase" folder on purpose, so nothing runs it by itself.

-- Chela's saved things, one row for each roadmap, chat, skill and so on. A deleted thing stays as {"gone": true}.
create table public.saved (
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  data jsonb not null,
  changed_at timestamptz not null default now(), -- when Dhruv changed it, by the clock of the device
  seq bigint not null default 0, -- goes up with each change, so a device can ask "what is new since 41?"
  written_at timestamptz not null default now(), -- when it was written, by the clock of the database
  primary key (owner, name)
);
create index saved_owner_seq on public.saved (owner, seq);
comment on table public.saved is 'Chela: saved things. Each row can be seen and changed only by its owner.';

-- The lock: without login there is nothing to see, and with login only your own rows.
alter table public.saved enable row level security;
revoke all on public.saved from public, anon, authenticated;
grant select, insert, update, delete on public.saved to authenticated;
create policy "Only the owner" on public.saved
  for all to authenticated
  using ((select auth.uid()) = owner)
  with check ((select auth.uid()) = owner);

-- Supabase's own helper that locks new tables. It works by itself, so nobody needs to call it.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- How everything looked at the start of each day, for the last seven days. The free plan has no backups.
create table public.saved_days (
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  data jsonb not null,
  primary key (owner, day)
);
comment on table public.saved_days is 'Chela: how everything looked at the start of each day, for the last seven days.';
alter table public.saved_days enable row level security;
revoke all on public.saved_days from public, anon, authenticated;
grant select, insert, delete on public.saved_days to authenticated;
create policy "Only the owner" on public.saved_days
  for all to authenticated
  using ((select auth.uid()) = owner)
  with check ((select auth.uid()) = owner);

-- The one question the app asks: "here is what changed, what is new since then?"
-- It works with the rights of the person who asks, so the locks above still count.
-- A thing is only written when the device has seen the newest one (base). If not, it gets the newest one back.
create or replace function public.sync_saved(since bigint, things jsonb default '[]'::jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  top bigint;
  thing jsonb;
  wrote text[] := '{}';
  refused text[] := '{}';
  n int;
begin
  if me is null then
    raise exception 'Please log in' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0)); -- one device at a time

  if not exists (select 1 from public.saved_days d where d.owner = me and d.day = current_date)
    and exists (select 1 from public.saved s where s.owner = me and s.written_at < current_date) then
    insert into public.saved_days (owner, day, data)
      select me, current_date, jsonb_object_agg(s.name, s.data)
      from public.saved s
      where s.owner = me and not s.data ? 'gone'
      having count(*) > 0;
  end if;
  delete from public.saved_days d where d.owner = me and d.day <= current_date - 7;

  select coalesce(max(s.seq), 0) into top from public.saved s where s.owner = me;
  for thing in select * from jsonb_array_elements(things) loop
    insert into public.saved as s (owner, name, data, changed_at, seq)
    values (
      me, thing ->> 'name', thing -> 'data',
      least(to_timestamp((thing ->> 'at')::double precision / 1000), now()), top + 1
    )
    on conflict (owner, name) do update
      set data = excluded.data, changed_at = excluded.changed_at, seq = excluded.seq, written_at = now()
      where s.seq = (thing ->> 'base')::bigint;
    get diagnostics n = row_count;
    if n > 0 then
      top := top + 1;
      wrote := wrote || (thing ->> 'name');
    else
      refused := refused || (thing ->> 'name');
    end if;
  end loop;

  return jsonb_build_object('top', top, 'rows', coalesce((
    select jsonb_agg(jsonb_build_object(
      'name', s.name,
      'seq', s.seq,
      'at', floor(extract(epoch from s.changed_at) * 1000),
      'mine', s.name = any (wrote),
      'data', case when s.name = any (wrote) then null else s.data end
    ) order by s.seq)
    from public.saved s
    where s.owner = me and (s.seq > since or s.name = any (refused))
  ), '[]'::jsonb));
end;
$$;
revoke execute on function public.sync_saved(bigint, jsonb) from public, anon;
grant execute on function public.sync_saved(bigint, jsonb) to authenticated;
