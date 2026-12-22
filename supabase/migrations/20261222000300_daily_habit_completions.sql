-- MetaDay: registros de conclusão de hábitos por data.
-- Os registros históricos existentes são preservados.
create table if not exists public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  completed_on date not null default current_date,
  created_at timestamptz not null default now()
);

create unique index if not exists habit_completions_habit_date_uidx
  on public.habit_completions (habit_id, completed_on);

create index if not exists habit_completions_user_date_idx
  on public.habit_completions (user_id, completed_on);

alter table public.habit_completions enable row level security;

drop policy if exists "Users manage own habit completions" on public.habit_completions;
create policy "Users manage own habit completions"
  on public.habit_completions
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on public.habit_completions to authenticated;
