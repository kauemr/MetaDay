-- Improve RLS evaluation cost and index foreign-key columns used by user-owned records.
-- Safe to re-run: policy rewrites are conditional and indexes use IF NOT EXISTS.

do $$
declare
  p record;
  clauses text;
begin
  for p in
    select schemaname, tablename, policyname, qual, with_check
    from pg_policies
    where schemaname = 'public'
      and (
        (qual is not null and qual like '%auth.uid()%' and qual not like '%SELECT auth.uid()%')
        or
        (with_check is not null and with_check like '%auth.uid()%' and with_check not like '%SELECT auth.uid()%')
      )
  loop
    clauses := '';
    if p.qual is not null then
      clauses := clauses || format(' USING (%s)', replace(p.qual, 'auth.uid()', '(select auth.uid())'));
    end if;
    if p.with_check is not null then
      clauses := clauses || format(' WITH CHECK (%s)', replace(p.with_check, 'auth.uid()', '(select auth.uid())'));
    end if;
    execute format('alter policy %I on %I.%I%s', p.policyname, p.schemaname, p.tablename, clauses);
  end loop;
end $$;

create index if not exists daily_plan_deferrals_habit_id_idx on public.daily_plan_deferrals (habit_id);
create index if not exists habit_completions_habit_user_idx on public.habit_completions (habit_id, user_id);
create index if not exists habit_logs_habit_id_idx on public.habit_logs (habit_id);
create index if not exists habit_reminders_user_id_idx on public.habit_reminders (user_id);
create index if not exists push_subscriptions_user_id_idx on public.push_subscriptions (user_id);
create index if not exists support_tickets_user_id_idx on public.support_tickets (user_id);

drop index if exists public.habit_completions_habit_date_uidx;
