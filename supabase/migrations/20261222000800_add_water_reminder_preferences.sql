alter table public.water_preferences
  add column if not exists reminder_enabled boolean not null default false,
  add column if not exists reminder_interval_minutes integer not null default 120,
  add column if not exists reminder_start_time time without time zone not null default '08:00',
  add column if not exists reminder_end_time time without time zone not null default '21:00',
  add column if not exists reminder_timezone text not null default 'America/Sao_Paulo',
  add column if not exists last_water_reminder_at timestamptz;

alter table public.water_preferences
  drop constraint if exists water_preferences_reminder_interval_check;
alter table public.water_preferences
  add constraint water_preferences_reminder_interval_check
  check (reminder_interval_minutes in (30, 60, 90, 120, 180));

alter table public.water_preferences
  drop constraint if exists water_preferences_reminder_window_check;
alter table public.water_preferences
  add constraint water_preferences_reminder_window_check
  check (reminder_start_time < reminder_end_time);
