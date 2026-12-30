-- Todos os lembretes de tarefas passam a tocar no horário agendado.
-- Ajusta preferências anteriores para não continuar enviando avisos antecipados.
alter table public.tasks
  alter column reminder_minutes_before set default 0;

alter table public.tasks
  drop constraint if exists tasks_reminder_minutes_before_check;

update public.tasks
set reminder_minutes_before = 0
where reminder_minutes_before <> 0;

-- Clear any previous early-delivery marker so enabled open tasks can alert
-- once again at their scheduled time after this behavior change.
update public.tasks
set reminder_sent_at = null,
    reminder_claimed_at = null
where reminder_enabled = true
  and status = 'open';

alter table public.tasks
  add constraint tasks_reminder_minutes_before_check
  check (reminder_minutes_before = 0);
