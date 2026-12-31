create or replace function public.get_dashboard_data(p_date date default current_date)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $function$
  select jsonb_build_object(
    'habits', coalesce((
      select jsonb_agg(to_jsonb(h) order by h.created_at)
      from public.habits h
      where h.user_id = (select auth.uid())
    ), '[]'::jsonb),
    'goals', coalesce((
      select jsonb_agg(to_jsonb(g) order by g.created_at)
      from public.goals g
      where g.user_id = (select auth.uid())
    ), '[]'::jsonb),
    'water', coalesce((
      select w.amount_ml
      from public.water_logs w
      where w.user_id = (select auth.uid()) and w.log_date = p_date
      limit 1
    ), 0),
    'history', coalesce((
      select jsonb_agg(jsonb_build_object('habit_id', hc.habit_id, 'completed_on', hc.completed_on) order by hc.completed_on desc)
      from public.habit_completions hc
      where hc.user_id = (select auth.uid())
        and hc.completed_on >= p_date - 366
        and hc.completed_on <= p_date
    ), '[]'::jsonb),
    'profile', (
      select jsonb_build_object(
        'plan', pr.plan,
        'subscription_status', pr.subscription_status,
        'premium_access_override', pr.premium_access_override,
        'subscription_period_end', pr.subscription_period_end,
        'grace_period_end', pr.grace_period_end
      )
      from public.profiles pr
      where pr.user_id = (select auth.uid())
      limit 1
    ),
    'reminders', coalesce((
      select jsonb_agg(jsonb_build_object(
        'habit_id', hr.habit_id,
        'reminder_time', hr.reminder_time,
        'timezone', hr.timezone,
        'enabled', hr.enabled
      ))
      from public.habit_reminders hr
      where hr.user_id = (select auth.uid())
    ), '[]'::jsonb),
    'waterWeek', coalesce((
      select jsonb_agg(jsonb_build_object('log_date', wl.log_date, 'amount_ml', wl.amount_ml) order by wl.log_date)
      from public.water_logs wl
      where wl.user_id = (select auth.uid())
        and wl.log_date >= p_date - 6
        and wl.log_date <= p_date
    ), '[]'::jsonb),
    'deferred', coalesce((
      select jsonb_agg(jsonb_build_object('habit_id', dpd.habit_id))
      from public.daily_plan_deferrals dpd
      where dpd.user_id = (select auth.uid()) and dpd.deferred_on = p_date
    ), '[]'::jsonb),
    'waterPreference', (
      select jsonb_build_object(
        'daily_goal_ml', wp.daily_goal_ml,
        'reminder_enabled', wp.reminder_enabled,
        'reminder_interval_minutes', wp.reminder_interval_minutes,
        'reminder_start_time', wp.reminder_start_time,
        'reminder_end_time', wp.reminder_end_time
      )
      from public.water_preferences wp
      where wp.user_id = (select auth.uid())
      limit 1
    )
  );
$function$;

revoke all on function public.get_dashboard_data(date) from public;
revoke all on function public.get_dashboard_data(date) from anon;
grant execute on function public.get_dashboard_data(date) to authenticated;
