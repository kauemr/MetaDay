const ALLOWED_REMINDER_MINUTES = [5, 10, 15, 30];

function getLocalDateTime(timestamp, timezone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(timestamp))
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}

/**
 * Returns true only during the minute in which a pending task's reminder
 * should be delivered, using the task owner's saved IANA timezone.
 */
export function isTaskReminderDue(task, now = Date.now()) {
  if (
    !task ||
    task.status !== "open" ||
    task.reminder_enabled !== true ||
    task.reminder_sent_at ||
    !task.due_date ||
    !task.scheduled_time
  ) return false;

  const minutesBefore = Number(task.reminder_minutes_before ?? 10);
  if (!ALLOWED_REMINDER_MINUTES.includes(minutesBefore)) return false;

  const timezone = typeof task.reminder_timezone === "string" && task.reminder_timezone.trim()
    ? task.reminder_timezone
    : "America/Sao_Paulo";

  try {
    const local = getLocalDateTime(now + minutesBefore * 60_000, timezone);
    return local.date === task.due_date && local.time === String(task.scheduled_time).slice(0, 5);
  } catch {
    return false;
  }
}
