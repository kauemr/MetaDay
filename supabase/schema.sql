-- ARQUIVO HISTÓRICO: esquema inicial e PARCIAL do MetaDay.
-- NÃO representa o banco atual e NÃO deve ser executado em produção nem usado
-- como procedimento de restauração. Contém apenas três tabelas e políticas
-- iniciais, com regras antigas que diferem do estado atual.
-- Consulte schema-reference.md para o inventário atualizado do banco vivo.
-- Consulte SCHEMA-RESTORE-GUIDE.md antes de preparar qualquer restauração.
--
-- MetaDay: tabelas iniciais com isolamento por usuário (RLS).
create extension if not exists pgcrypto;

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  amount_ml integer not null default 0 check (amount_ml >= 0 and amount_ml <= 10000),
  unique (user_id, log_date)
);

alter table public.habits enable row level security;
alter table public.goals enable row level security;
alter table public.water_logs enable row level security;

drop policy if exists "Users manage own habits" on public.habits;
create policy "Users manage own habits" on public.habits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own goals" on public.goals;
create policy "Users manage own goals" on public.goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own water logs" on public.water_logs;
create policy "Users manage own water logs" on public.water_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.habits, public.goals, public.water_logs to authenticated;
