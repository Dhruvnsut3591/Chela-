-- What is in Chela's Supabase database. Already run on 24 December 2026.
-- This file is only a copy to read. It is not in a "supabase" folder on purpose, so nothing runs it by itself.

-- One empty table for Chela's saved things. The app does not use it yet (online saving comes later).
create table public.saved (
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  data jsonb not null,
  changed_at timestamptz not null default now(),
  primary key (owner, name)
);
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
