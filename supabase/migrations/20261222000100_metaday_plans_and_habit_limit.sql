-- MetaDay: planos Free/Premium e limite seguro de hábitos.
-- Todos os usuários existentes começam no Free; nenhum hábito existente é removido.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'premium')),
  subscription_status text not null default 'inactive' check (subscription_status in ('inactive', 'active', 'past_due', 'canceled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select to authenticated using (auth.uid() = user_id);
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
create or replace function public.create_metaday_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_metaday_profile on auth.users;
create trigger on_auth_user_created_metaday_profile after insert on auth.users for each row execute procedure public.create_metaday_profile();
insert into public.profiles (user_id) select id from auth.users on conflict (user_id) do nothing;
create or replace function public.enforce_metaday_free_habit_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare current_plan text := 'free'; current_status text := 'inactive'; habit_count integer := 0;
begin
  select plan, subscription_status into current_plan, current_status from public.profiles where user_id = new.user_id;
  if current_plan = 'premium' and current_status = 'active' then return new; end if;
  select count(*) into habit_count from public.habits where user_id = new.user_id;
  if habit_count >= 5 then
    raise exception 'Limite do plano gratuito: 5 hábitos ativos. Conheça o MetaDay Premium.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
drop trigger if exists metaday_free_habit_limit on public.habits;
create trigger metaday_free_habit_limit before insert on public.habits for each row execute procedure public.enforce_metaday_free_habit_limit();
