-- Habit-tracker schema: profiles, cloud-synced habits, avatar storage.
-- Paste into the Supabase SQL editor (Dashboard → SQL → New query → Run).
-- Safe to re-run (idempotent).

-- ── Profiles (1:1 with auth.users) ────────────────────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url   text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "own profile read"   on public.profiles;
drop policy if exists "own profile insert" on public.profiles;
drop policy if exists "own profile update" on public.profiles;
create policy "own profile read"   on public.profiles for select to authenticated using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Auto-create a profile row when a user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Habits (cloud-synced; id is the client-generated id, so local ⇄ cloud match) ──
create table if not exists public.habits (
  id              text primary key,
  user_id         uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name            text not null check (char_length(name) > 0),
  emoji           text not null default '💪',
  color           text not null default 'blue'
                    check (color in ('blue','green','purple','orange','red','pink')),
  completed_dates text[] not null default '{}',     -- YYYY-MM-DD keys
  duration_days   integer,                          -- null = ongoing
  program_done_at timestamptz,
  created_at      timestamptz not null default now()
);

alter table public.habits enable row level security;

drop policy if exists "own habits" on public.habits;
create policy "own habits" on public.habits for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Optional realtime sync across a user's devices:
-- alter publication supabase_realtime add table public.habits;

-- ── Avatar storage (public bucket; each user writes only their own folder) ──
insert into storage.buckets (id, name, public)
  values ('avatars', 'avatars', true)
  on conflict (id) do nothing;

drop policy if exists "avatar public read" on storage.objects;
drop policy if exists "avatar write own"   on storage.objects;
drop policy if exists "avatar update own"  on storage.objects;
drop policy if exists "avatar delete own"  on storage.objects;
create policy "avatar public read" on storage.objects for select to public
  using (bucket_id = 'avatars');
create policy "avatar write own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar update own" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
