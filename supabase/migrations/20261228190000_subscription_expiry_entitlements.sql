-- Subscription entitlement expiry and short payment grace window.
-- Existing data is never deleted or rewritten by this migration.
alter table public.profiles
  add column if not exists subscription_period_end timestamptz,
  add column if not exists grace_period_end timestamptz,
  add column if not exists payment_provider text,
  add column if not exists provider_subscription_id text,
  add column if not exists last_payment_event_id text;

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
        (p.subscription_status = 'active'
          and p.subscription_period_end is not null
          and p.subscription_period_end > pg_catalog.now())
        or
        (p.subscription_status in ('active', 'past_due')
          and coalesce(p.grace_period_end, p.subscription_period_end + interval '3 days') > pg_catalog.now())
      )
  );
$$;

revoke all on function private.metaday_has_premium_access(uuid) from public, anon, authenticated;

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
