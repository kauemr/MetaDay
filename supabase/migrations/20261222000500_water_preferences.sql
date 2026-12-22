-- MetaDay: meta diária de água configurável por usuário.
create table if not exists public.water_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_goal_ml integer not null default 2000
    check (daily_goal_ml between 500 and 10000),
  updated_at timestamptz not null default now()
);

alter table public.water_preferences enable row level security;

drop policy if exists "Users manage own water preferences" on public.water_preferences;
create policy "Users manage own water preferences"
on public.water_preferences
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

revoke all privileges on table public.water_preferences from anon, public;
grant select, insert, update, delete on table public.water_preferences to authenticated;
