-- MetaDay: limite de 5 metas no plano Free.
-- Não altera nem remove metas já existentes.
create or replace function public.enforce_metaday_free_goal_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  current_plan text := 'free';
  current_status text := 'inactive';
  goal_count integer := 0;
begin
  select plan, subscription_status
  into current_plan, current_status
  from public.profiles
  where user_id = new.user_id
  for update;

  if current_plan = 'premium' and current_status = 'active' then
    return new;
  end if;

  select count(*)
  into goal_count
  from public.goals
  where user_id = new.user_id;

  if goal_count >= 5 then
    raise exception
      'Limite do plano gratuito: 5 metas. Conheça o MetaDay Premium.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists metaday_free_goal_limit on public.goals;

create trigger metaday_free_goal_limit
before insert on public.goals
for each row
execute procedure public.enforce_metaday_free_goal_limit();
