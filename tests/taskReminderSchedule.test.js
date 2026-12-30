import test from 'node:test';
import assert from 'node:assert/strict';
import { isTaskReminderDue } from '../supabase/functions/daily-reminders/taskReminderSchedule.js';

const task = {
  status: 'open',
  reminder_enabled: true,
  reminder_minutes_before: 10,
  reminder_timezone: 'America/Sao_Paulo',
  reminder_sent_at: null,
  due_date: '2026-12-29',
  scheduled_time: '09:00:00'
};

test('sends at the selected lead time in the saved timezone', () => {
  assert.equal(isTaskReminderDue(task, Date.parse('2026-12-29T11:50:00.000Z')), true);
});

test('does not send before the selected reminder minute', () => {
  assert.equal(isTaskReminderDue(task, Date.parse('2026-12-29T11:49:00.000Z')), false);
});

test('handles a reminder that crosses midnight in the task timezone', () => {
  const midnightTask = { ...task, due_date: '2026-12-30', scheduled_time: '00:00:00' };
  assert.equal(isTaskReminderDue(midnightTask, Date.parse('2026-12-30T02:50:00.000Z')), true);
});

test('does not notify completed, disabled, or already-notified tasks', () => {
  const now = Date.parse('2026-12-29T11:50:00.000Z');
  assert.equal(isTaskReminderDue({ ...task, status: 'completed' }, now), false);
  assert.equal(isTaskReminderDue({ ...task, reminder_enabled: false }, now), false);
  assert.equal(isTaskReminderDue({ ...task, reminder_sent_at: '2026-12-29T11:50:00.000Z' }, now), false);
});

test('rejects tasks without a scheduled date or time and unsupported offsets', () => {
  const now = Date.parse('2026-12-29T11:50:00.000Z');
  assert.equal(isTaskReminderDue({ ...task, due_date: null }, now), false);
  assert.equal(isTaskReminderDue({ ...task, scheduled_time: null }, now), false);
  assert.equal(isTaskReminderDue({ ...task, reminder_minutes_before: 20 }, now), false);
});

test('does not throw for an invalid timezone', () => {
  assert.equal(isTaskReminderDue({ ...task, reminder_timezone: 'Mars/Olympus' }, Date.parse('2026-12-29T11:50:00.000Z')), false);
});
