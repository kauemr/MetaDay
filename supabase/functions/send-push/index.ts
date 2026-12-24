
import { createClient } from "npm:@supabase/supabase-js@2";
import { getAdminClient, mapWithConcurrency } from "../_shared/supabase.ts";
import webpush from "npm:web-push@3.6.7";

// Restrict browser calls to the published app and local development origins.
// Add a custom production domain through the Supabase secret
// METADAY_ALLOWED_ORIGINS (comma-separated exact origins).
const defaultAllowedOrigins = [
  "https://kauemr.github.io",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];
const allowedOrigins = new Set(
  (Deno.env.get("METADAY_ALLOWED_ORIGINS") || defaultAllowedOrigins.join(","))
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

function getCorsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (origin && !allowedOrigins.has(origin)) {
    return new Response("Origem não permitida", {
      status: 403,
      headers: { "Vary": "Origin" },
    });
  }
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response("Method not allowed", {
        status: 405,
        headers: corsHeaders,
      });
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response("Não autorizado", {
        status: 401,
        headers: corsHeaders,
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    if (!supabaseUrl || !anonKey) {
      throw new Error("Configuração pública do Supabase incompleta.");
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: authError } =
      await authClient.auth.getUser();

    if (authError || !userData.user) {
      return new Response("Sessão inválida", {
        status: 401,
        headers: corsHeaders,
      });
    }
    
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return new Response("Corpo da requisição inválido", {
        status: 400,
        headers: corsHeaders,
      });
    }

    if (body.action === "get-public-key") {
      return new Response(
        JSON.stringify({ publicKey: Deno.env.get("VAPID_PUBLIC_KEY") }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const admin = getAdminClient();

    const { data: subscriptions, error } = await admin
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth")
      .eq("user_id", userData.user.id);

    if (error) throw error;

    webpush.setVapidDetails(
      Deno.env.get("VAPID_SUBJECT")!,
      Deno.env.get("VAPID_PUBLIC_KEY")!,
      Deno.env.get("VAPID_PRIVATE_KEY")!,
    );

    const title = typeof body.title === "string"
      ? (body.title.trim().slice(0, 80) || "MetaDay")
      : "MetaDay";
    const message = typeof body.body === "string"
      ? (body.body.trim().slice(0, 240) || "Está na hora de conferir suas metas!")
      : "Está na hora de conferir suas metas!";
    const url = typeof body.url === "string" && body.url.startsWith("/")
      ? body.url.slice(0, 500)
      : "/MetaDay/";

    // Keep per-invocation outbound fan-out bounded. Each Edge isolate may
    // process multiple invocations, so this is not a project-wide DB limit.
    const results = await mapWithConcurrency(
      subscriptions || [],
      5,
      async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            JSON.stringify({ title, body: message, url }),
          );
          return true;
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) {
            await admin.from("push_subscriptions").delete().eq("id", sub.id);
          }
          console.error("Falha no envio:", status || err);
          return false;
        }
      },
    );

    return new Response(
      JSON.stringify({
        sent: results.filter(Boolean).length,
        total: results.length,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "Falha ao enviar notificações" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
