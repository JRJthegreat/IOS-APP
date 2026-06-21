-- Reference schema for the `tasks` feature.
-- Paste into the Supabase SQL editor (Dashboard → SQL → New query → Run).

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title text not null check (char_length(title) > 0),
  completed boolean not null default false,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  created_at timestamptz not null default now()
);

-- Row Level Security: every user can only see/modify their own rows.
alter table public.tasks enable row level security;

create policy "Users manage own tasks"
  on public.tasks
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Realtime (optional): stream changes to subscribed clients.
-- alter publication supabase_realtime add table public.tasks;

-- --------------------------------------------------------------------
-- DEV ONLY: to test without building auth first, comment out the policy
-- above and the line below to allow anonymous full access. NEVER ship this.
-- create policy "dev anon full access" on public.tasks for all
--   to anon using (true) with check (true);
-- (You must also remove the `default auth.uid()` / not-null on user_id.)
-- --------------------------------------------------------------------
