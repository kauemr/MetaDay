create table if not exists public.habit_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null unique references public.habits(id) on delete cascade,
  reminder_time time without time zone not null,
  timezone text not null default 'America/Sao_Paulo',
  enabled boolean not null default true,
  last_notified_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint habit_reminders_timezone_length check (char_length(timezone) between 1 and 80)
);

create index if not exists habit_reminders_due_idx
  on public.habit_reminders (enabled, reminder_time);

alter table public.habit_reminders enable row level security;

revoke all on public.habit_reminders from anon, authenticated;
grant select, delete on public.habit_reminders to authenticated;
grant insert (user_id, habit_id, reminder_time, timezone, enabled)
  on public.habit_reminders to authenticated;
grant update (reminder_time, timezone, enabled, updated_at)
  on public.habit_reminders to authenticated;
grant all on public.habit_reminders to service_role;

drop policy if exists "Users can view their own habit reminders" on public.habit_reminders;
create policy "Users can view their own habit reminders"
  on public.habit_reminders for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users can create reminders for their own habits" on public.habit_reminders;
create policy "Users can create reminders for their own habits"
  on public.habit_reminders for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.habits h
      where h.id = habit_id and h.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users can update their own habit reminders" on public.habit_reminders;
create policy "Users can update their own habit reminders"
  on public.habit_reminders for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.habits h
      where h.id = habit_id and h.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users can delete their own habit reminders" on public.habit_reminders;
create policy "Users can delete their own habit reminders"
  on public.habit_reminders for delete to authenticated
  using (user_id = (select auth.uid()));

select cron.alter_job(
  job_id := (select jobid from cron.job where jobname = 'metaday-daily-reminders-1600'),
  schedule := '* * * * *'
);
