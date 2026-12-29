-- Subscription entitlement expiry and short payment grace window.
-- Existing data is never deleted or rewritten by this migration.
alter table public.profiles
  add column if not exists subscription_period_end timestamptz,
  add column if not exists grace_period_end timestamptz,
  add column if not exists payment_provider text,
  add column if not exists provider_subscription_id text,
  add column if not exists last_payment_event_id text,
  add column if not exists premium_access_override boolean not null default false;
  add column if not exists premium_access_override boolean not null default false;

alter table public.profiles
  add constraint profiles_payment_provider_check
  check (payment_provider is null or payment_provider = 'mercado_pago');

create unique index if not exists profiles_provider_subscription_unique
  on public.profiles (payment_provider, provider_subscription_id)
  where payment_provider is not null and provider_subscription_id is not null;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.metaday_has_premium_access(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.user_id = p_user_id
      and p.plan = 'premium'
      and (
        p.premium_access_override is true
        or (
          (p.subscription_status = 'active'
            and p.subscription_period_end is not null
            and p.subscription_period_end > pg_catalog.now())
          or
          (p.subscription_status in ('active', 'past_due')
            and coalesce(p.grace_period_end, p.subscription_period_end + interval '3 days') > pg_catalog.now())
        )
      )
  );
$$;

revoke all on function private.metaday_has_premium_access(uuid) from public, anon, authenticated;

-- Authenticated users cannot grant themselves permanent Premium access.
create or replace function public.protect_premium_access_override()
returns trigger
language plpgsql
security definer
set search_path = ''
as $
begin
  if auth.uid() is not null and new.premium_access_override is distinct from old.premium_access_override then
    raise exception 'Este campo só pode ser alterado por uma operação administrativa segura.'
      using errcode = '42501';
  end if;
  return new;
end;
$;

drop trigger if exists protect_premium_access_override on public.profiles;
create trigger protect_premium_access_override
before update of premium_access_override on public.profiles
for each row execute procedure public.protect_premium_access_override();

-- Prevent users from granting themselves the permanent Premium override.
create or replace function public.protect_premium_access_override()
returns trigger
language plpgsql
security definer
set search_path = ''
as $
begin
  if auth.uid() is not null and new.premium_access_override is distinct from old.premium_access_override then
    raise exception 'Este campo só pode ser alterado por uma operação administrativa segura.'
      using errcode = '42501';
  end if;
  return new;
end;
$;

drop trigger if exists protect_premium_access_override on public.profiles;
create trigger protect_premium_access_override
before update of premium_access_override on public.profiles
for each row execute procedure public.protect_premium_access_override();

create or replace function public.enforce_metaday_free_habit_limit()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
declare
  habit_count integer := 0;
begin
  if private.metaday_has_premium_access(new.user_id) then
    return new;
  end if;

  select count(*) into habit_count
  from public.habits
  where user_id = new.user_id;

  if habit_count >= 5 then
    raise exception 'Limite do plano gratuito: 5 hábitos ativos. Conheça o MetaDay Premium.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create or replace function public.enforce_metaday_free_goal_limit()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
declare
  goal_count integer := 0;
begin
  if private.metaday_has_premium_access(new.user_id) then
    return new;
  end if;

  select count(*) into goal_count
  from public.goals
  where user_id = new.user_id;

  if goal_count >= 5 then
    raise exception 'Limite do plano gratuito: 5 metas. Conheça o MetaDay Premium.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

comment on column public.profiles.subscription_period_end is
  'Fim do período já pago; Premium ativo só é válido até esta data.';
comment on column public.profiles.grace_period_end is
  'Fim da tolerância temporária para pagamento atrasado; preenchido somente por integração confiável no servidor.';
comment on column public.profiles.last_payment_event_id is
  'Identificador do último evento de cobrança processado para idempotência futura.';

create or replace function public.enforce_metaday_premium_water_reminder()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if new.reminder_enabled and not private.metaday_has_premium_access(new.user_id) then
    raise exception 'O lembrete inteligente de água é exclusivo do MetaDay Premium.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists metaday_premium_water_reminder on public.water_preferences;
create trigger metaday_premium_water_reminder
before insert or update of reminder_enabled on public.water_preferences
for each row
execute procedure public.enforce_metaday_premium_water_reminder();


-- Keep the client entitlement snapshot complete and consistent with the server-side helper.
create or replace function public.get_dashboard_data(p_date date default current_date)
returns jsonb
language sql
stable
set search_path = ''
as $function$
  select jsonb_build_object(
    'habits', coalesce((select jsonb_agg(to_jsonb(h) order by h.created_at) from public.habits h where h.user_id = (select auth.uid())), '[]'::jsonb),
    'goals', coalesce((select jsonb_agg(to_jsonb(g) order by g.created_at) from public.goals g where g.user_id = (select auth.uid())), '[]'::jsonb),
    'water', coalesce((select w.amount_ml from public.water_logs w where w.user_id = (select auth.uid()) and w.log_date = p_date limit 1), 0),
    'history', coalesce((select jsonb_agg(jsonb_build_object('habit_id', hc.habit_id, 'completed_on', hc.completed_on) order by hc.completed_on desc) from public.habit_completions hc where hc.user_id = (select auth.uid()) and hc.completed_on >= p_date - 366 and hc.completed_on <= p_date), '[]'::jsonb),
    'profile', (select jsonb_build_object('plan', pr.plan, 'subscription_status', pr.subscription_status, 'subscription_period_end', pr.subscription_period_end, 'grace_period_end', pr.grace_period_end, 'premium_access_override', pr.premium_access_override) from public.profiles pr where pr.user_id = (select auth.uid()) limit 1),
    'reminders', coalesce((select jsonb_agg(jsonb_build_object('habit_id', hr.habit_id, 'reminder_time', hr.reminder_time, 'timezone', hr.timezone, 'enabled', hr.enabled)) from public.habit_reminders hr where hr.user_id = (select auth.uid())), '[]'::jsonb),
    'waterWeek', coalesce((select jsonb_agg(jsonb_build_object('log_date', wl.log_date, 'amount_ml', wl.amount_ml) order by wl.log_date) from public.water_logs wl where wl.user_id = (select auth.uid()) and wl.log_date >= p_date - 6 and wl.log_date <= p_date), '[]'::jsonb),
    'deferred', coalesce((select jsonb_agg(jsonb_build_object('habit_id', dpd.habit_id)) from public.daily_plan_deferrals dpd where dpd.user_id = (select auth.uid()) and dpd.deferred_on = p_date), '[]'::jsonb),
    'waterPreference', (select jsonb_build_object('daily_goal_ml', wp.daily_goal_ml, 'reminder_enabled', wp.reminder_enabled, 'reminder_interval_minutes', wp.reminder_interval_minutes, 'reminder_start_time', wp.reminder_start_time, 'reminder_end_time', wp.reminder_end_time) from public.water_preferences wp where wp.user_id = (select auth.uid()) limit 1)
  );
$function$;
