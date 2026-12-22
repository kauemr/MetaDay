-- MetaDay: reforço de isolamento entre usuários no histórico de hábitos.
-- Não remove nem altera registros válidos existentes.

-- 1) Verifica os registros existentes antes de adicionar a proteção relacional.
do $$
begin
  if exists (
    select 1
    from public.habit_completions hc
    left join public.habits h
      on h.id = hc.habit_id
     and h.user_id = hc.user_id
    where h.id is null
  ) then
    raise exception 'Existem registros de histórico associados a um hábito de outra conta. Nenhum dado foi alterado. Revise esses registros antes de aplicar esta migração.';
  end if;
end;
$$;

-- 2) Permite que o banco exija que o hábito e o histórico pertençam à mesma conta.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'habits_id_user_id_unique'
      and conrelid = 'public.habits'::regclass
  ) then
    alter table public.habits
      add constraint habits_id_user_id_unique unique (id, user_id);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'habit_completions_habit_owner_fkey'
      and conrelid = 'public.habit_completions'::regclass
  ) then
    alter table public.habit_completions
      add constraint habit_completions_habit_owner_fkey
      foreign key (habit_id, user_id)
      references public.habits (id, user_id)
      on delete cascade;
  end if;
end;
$$;

-- 3) Mantém o usuário limitado aos históricos dos próprios hábitos.
alter table public.habit_completions enable row level security;

drop policy if exists "Users manage own habit completions"
  on public.habit_completions;

create policy "Users manage own habit completions"
  on public.habit_completions
  for all
  to authenticated
  using (
    auth.uid() = user_id
    and exists (
      select 1
      from public.habits h
      where h.id = habit_completions.habit_id
        and h.user_id = auth.uid()
    )
  )
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.habits h
      where h.id = habit_completions.habit_id
        and h.user_id = auth.uid()
    )
  );

grant select, insert, update, delete
  on public.habit_completions to authenticated;

-- 4) Serializa a verificação do limite Free para evitar duas inserções
-- simultâneas ultrapassarem o limite de hábitos.
create or replace function public.enforce_metaday_free_habit_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  current_plan text := 'free';
  current_status text := 'inactive';
  habit_count integer := 0;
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
    into habit_count
    from public.habits
   where user_id = new.user_id;

  if habit_count >= 5 then
    raise exception
      'Limite do plano gratuito: 5 hábitos ativos. Conheça o MetaDay Premium.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;
