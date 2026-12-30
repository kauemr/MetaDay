-- Preferências de lembretes push para tarefas com data e horário.
-- Tarefas existentes permanecem sem lembretes por padrão.
alter table public.tasks
  add column if not exists reminder_enabled boolean not null default false,
  add column if not exists reminder_minutes_before integer not null default 10
    check (reminder_minutes_before in (5, 10, 15, 30)),
  add column if not exists reminder_timezone text not null default 'America/Sao_Paulo'
    check (char_length(btrim(reminder_timezone)) between 1 and 80),
  add column if not exists reminder_sent_at timestamptz,
  add column if not exists reminder_claimed_at timestamptz;

create index if not exists tasks_pending_reminders_due_idx
  on public.tasks (due_date, scheduled_time, reminder_claimed_at)
  where status = 'open'
    and reminder_enabled = true
    and reminder_sent_at is null;
