import { getAdminClient } from "../_shared/supabase.ts";
import webpush from "npm:web-push@3.6.7";
import { hasPremiumAccess } from "../_shared/subscription.ts";
import { isTaskReminderDue } from "./taskReminderSchedule.js";

Deno.serve(async (req: Request) => {
  const cronSecret = Deno.env.get("METADAY_CRON_SECRET");
  if (!cronSecret || req.headers.get("Authorization") !== `Bearer ${cronSecret}`) {
    return new Response("Não autorizado", { status: 401 });
  }
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  try {
    const vapidSubject = Deno.env.get("VAPID_SUBJECT");
    const vapidPublic = Deno.env.get("VAPID_PUBLIC_KEY");
    const vapidPrivate = Deno.env.get("VAPID_PRIVATE_KEY");
    if (!vapidSubject || !vapidPublic || !vapidPrivate) {
      throw new Error("Configuração de notificações incompleta.");
    }

    const admin = getAdminClient();
    webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

    const { data: reminders, error } = await admin
      .from("habit_reminders")
      .select("id, user_id, habit_id, reminder_time, timezone, last_notified_on, habits!inner(title, active)")
      .eq("enabled", true)
      .eq("habits.active", true);
    if (error) throw error;

    let sent = 0;
    let due = 0;
    for (const reminder of reminders || []) {
      const timezone = reminder.timezone || "America/Sao_Paulo";
      let parts: Record<string, string>;
      try {
        parts = Object.fromEntries(
          new Intl.DateTimeFormat("en-CA", {
            timeZone: timezone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
          }).formatToParts(new Date(Date.now() + 5 * 60 * 1000))
            .filter((part) => part.type !== "literal")
            .map((part) => [part.type, part.value]),
        );
      } catch {
        console.error("Fuso horário inválido no lembrete:", timezone);
        continue;
      }

      const localDate = `${parts.year}-${parts.month}-${parts.day}`;
      const localTime = `${parts.hour}:${parts.minute}`;
      const scheduledTime = String(reminder.reminder_time).slice(0, 5);
      if (localTime !== scheduledTime || reminder.last_notified_on === localDate) continue;
      due++;

      const habit = Array.isArray(reminder.habits) ? reminder.habits[0] : reminder.habits;
      const habitTitle = habit?.title || "seu hábito";

      const { data: completion, error: completionError } = await admin
        .from("habit_completions")
        .select("id")
        .eq("user_id", reminder.user_id)
        .eq("habit_id", reminder.habit_id)
        .eq("completed_on", localDate)
        .maybeSingle();
      if (completionError) throw completionError;
      if (completion) {
        await admin.from("habit_reminders").update({ last_notified_on: localDate }).eq("id", reminder.id);
        continue;
      }

      const { data: subscriptions, error: subscriptionError } = await admin
        .from("push_subscriptions")
        .select("id, endpoint, p256dh, auth")
        .eq("user_id", reminder.user_id);
      if (subscriptionError) throw subscriptionError;

      let delivered = false;
      for (const sub of subscriptions || []) {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            JSON.stringify({
              title: "MetaDay · Lembrete",
              body: `Você tem "${habitTitle}" em 5 minutos.`,
              url: "/MetaDay/#daily-plan",
            }),
          );
          sent++;
          delivered = true;
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) {
            await admin.from("push_subscriptions").delete().eq("id", sub.id);
          }
          console.error("Falha ao enviar lembrete:", status || err);
        }
      }

      if (delivered) {
        await admin.from("habit_reminders")
          .update({ last_notified_on: localDate })
          .eq("id", reminder.id);
      }
    }


    // Task reminders share the existing push subscriptions and one-minute cron.
    // Only tasks opted into reminders are queried; RLS is bypassed only in this
    // cron-secret-protected server function using the admin client.
    const { data: taskReminders, error: taskRemindersError } = await admin
      .from("tasks")
      .select("id, user_id, title, due_date, scheduled_time, status, reminder_enabled, reminder_minutes_before, reminder_timezone, reminder_sent_at, reminder_claimed_at")
      .eq("status", "open")
      .eq("reminder_enabled", true)
      .is("reminder_sent_at", null)
      .not("due_date", "is", null)
      .not("scheduled_time", "is", null);
    if (taskRemindersError) throw taskRemindersError;

    let taskSent = 0;
    let taskDue = 0;
    const taskChecked = taskReminders?.length || 0;
    const subscriptionsByUser = new Map<string, Array<{
      id: string;
      endpoint: string;
      p256dh: string;
      auth: string;
    }>>();

    for (const task of taskReminders || []) {
      if (!isTaskReminderDue(task)) continue;
      taskDue++;

      let subscriptions = subscriptionsByUser.get(task.user_id);
      if (!subscriptions) {
        const { data, error: subscriptionError } = await admin
          .from("push_subscriptions")
          .select("id, endpoint, p256dh, auth")
          .eq("user_id", task.user_id);
        if (subscriptionError) throw subscriptionError;
        subscriptions = data || [];
        subscriptionsByUser.set(task.user_id, subscriptions);
      }
      if (subscriptions.length === 0) continue;

      // Claim atomically so overlapping cron invocations cannot notify twice.
      // A stale claim can be recovered after five minutes if a worker stopped.
      const claimNow = Date.now();
      const staleClaimBefore = new Date(claimNow - 5 * 60 * 1000).toISOString();
      const claimedAt = new Date(claimNow).toISOString();
      const { data: claimedTask, error: claimError } = await admin
        .from("tasks")
        .update({ reminder_claimed_at: claimedAt })
        .eq("id", task.id)
        .eq("user_id", task.user_id)
        .eq("status", "open")
        .eq("reminder_enabled", true)
        .is("reminder_sent_at", null)
        .or(`reminder_claimed_at.is.null,reminder_claimed_at.lt.${staleClaimBefore}`)
        .select("id")
        .maybeSingle();
      if (claimError) throw claimError;
      if (!claimedTask) continue;

      const taskTitle = String(task.title || "Sua tarefa").replace(/\\s+/g, " ").slice(0, 100);
      const minutesBefore = Number(task.reminder_minutes_before) || 10;
      let delivered = false;
      for (const sub of subscriptions) {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            JSON.stringify({
              title: "MetaDay · Lembrete de tarefa",
              body: `Sua tarefa "${taskTitle}" começa em ${minutesBefore} minutos.`,
              url: "/MetaDay/#daily-plan",
            }),
          );
          taskSent++;
          delivered = true;
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) {
            await admin.from("push_subscriptions").delete().eq("id", sub.id);
          }
          console.error("Falha ao enviar lembrete de tarefa:", status || err);
        }
      }

      if (delivered) {
        const { error: sentUpdateError } = await admin
          .from("tasks")
          .update({
            reminder_sent_at: new Date().toISOString(),
            reminder_claimed_at: null,
          })
          .eq("id", task.id)
          .eq("user_id", task.user_id)
          .is("reminder_sent_at", null);
        if (sentUpdateError) throw sentUpdateError;
      } else {
        const { error: releaseError } = await admin
          .from("tasks")
          .update({ reminder_claimed_at: null })
          .eq("id", task.id)
          .eq("user_id", task.user_id)
          .is("reminder_sent_at", null);
        if (releaseError) throw releaseError;
      }
    }

    const { data: premiumProfiles, error: premiumProfilesError } = await admin
      .from("profiles")
      .select("user_id, plan, subscription_status, subscription_period_end, grace_period_end, premium_access_override")
      .eq("plan", "premium");
    if (premiumProfilesError) throw premiumProfilesError;
    const premiumUserIds = new Set((premiumProfiles || [])
      .filter((profile) => hasPremiumAccess(profile))
      .map((profile) => profile.user_id));

    const { data: waterPreferences, error: waterPreferencesError } = await admin
      .from("water_preferences")
      .select("user_id, reminder_interval_minutes, reminder_start_time, reminder_end_time, reminder_timezone, last_water_reminder_at")
      .eq("reminder_enabled", true);
    if (waterPreferencesError) throw waterPreferencesError;

    let waterSent = 0;
    for (const preference of waterPreferences || []) {
      if (!premiumUserIds.has(preference.user_id)) continue;
      const timezone = preference.reminder_timezone || "America/Sao_Paulo";
      let parts: Record<string, string>;
      try {
        parts = Object.fromEntries(
          new Intl.DateTimeFormat("en-CA", {
            timeZone: timezone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
          }).formatToParts(new Date())
            .filter((part) => part.type !== "literal")
            .map((part) => [part.type, part.value]),
        );
      } catch {
        console.error("Fuso horário inválido no lembrete de água:", timezone);
        continue;
      }

      const localTime = `${parts.hour}:${parts.minute}`;
      const startTime = String(preference.reminder_start_time).slice(0, 5);
      const endTime = String(preference.reminder_end_time).slice(0, 5);
      if (localTime < startTime || localTime >= endTime) continue;

      const intervalMinutes = Number(preference.reminder_interval_minutes) || 120;
      const lastSentAt = preference.last_water_reminder_at
        ? new Date(preference.last_water_reminder_at).getTime()
        : Date.now();
      if (!preference.last_water_reminder_at) {
        await admin.from("water_preferences")
          .update({ last_water_reminder_at: new Date().toISOString() })
          .eq("user_id", preference.user_id);
        continue;
      }
      if (Date.now() - lastSentAt < intervalMinutes * 60 * 1000) continue;

      const { data: subscriptions, error: subscriptionError } = await admin
        .from("push_subscriptions")
        .select("id, endpoint, p256dh, auth")
        .eq("user_id", preference.user_id);
      if (subscriptionError) throw subscriptionError;

      let delivered = false;
      for (const sub of subscriptions || []) {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            JSON.stringify({
              title: "MetaDay · Pausa para água",
              body: "Hora de fazer uma pausa e beber água.",
              url: "/MetaDay/#water",
            }),
          );
          waterSent++;
          delivered = true;
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) {
            await admin.from("push_subscriptions").delete().eq("id", sub.id);
          }
          console.error("Falha ao enviar lembrete de água:", status || err);
        }
      }

      if (delivered) {
        await admin.from("water_preferences")
          .update({ last_water_reminder_at: new Date().toISOString() })
          .eq("user_id", preference.user_id);
      }
    }

    return Response.json({ due, sent, checked: reminders?.length || 0, taskDue, taskSent, taskChecked, waterSent, waterChecked: waterPreferences?.length || 0 });
  } catch (error) {
    console.error("Erro nos lembretes programados:", error);
    return Response.json({ error: "Falha ao enviar lembretes programados" }, { status: 500 });
  }
});
