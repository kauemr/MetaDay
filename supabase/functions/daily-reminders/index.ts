import { getAdminClient } from "../_shared/supabase.ts";
import webpush from "npm:web-push@3.6.7";
import { hasPremiumAccess } from "../_shared/subscription.ts";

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

    return Response.json({ due, sent, checked: reminders?.length || 0, waterSent, waterChecked: waterPreferences?.length || 0 });
  } catch (error) {
    console.error("Erro nos lembretes programados:", error);
    return Response.json({ error: "Falha ao enviar lembretes programados" }, { status: 500 });
  }
});
