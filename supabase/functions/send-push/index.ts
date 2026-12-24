import { createClient } from "npm:@supabase/supabase-js@2";

// This endpoint only returns the public VAPID key. Push delivery is handled
// exclusively by daily-reminders, which validates its own cron secret.
const defaultAllowedOrigins = ["https://kauemr.github.io"];

function buildAllowedOrigins(): Set<string> {
  const configured = Deno.env.get("METADAY_ALLOWED_ORIGINS");
  const origins = configured
    ? configured.split(",").map((origin) => origin.trim()).filter(Boolean)
    : [];

  // Keep the production app origin allowed even when optional origins are configured.
  const allowed = new Set<string>(defaultAllowedOrigins);
  for (const origin of origins) {
    let parsed: URL;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error("METADAY_ALLOWED_ORIGINS contém uma origem inválida.");
    }

    const isHttpsOrigin = parsed.protocol === "https:" && parsed.origin === origin;
    const isLoopbackOrigin = parsed.protocol === "http:"
      && ["localhost", "127.0.0.1"].includes(parsed.hostname)
      && parsed.origin === origin;

    if (!isHttpsOrigin && !isLoopbackOrigin) {
      throw new Error("CORS aceita apenas origens HTTPS exatas (ou localhost para desenvolvimento).");
    }
    allowed.add(parsed.origin);
  }
  return allowed;
}

const allowedOrigins = buildAllowedOrigins();

function securityHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff",
  };
  if (origin && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function corsHeaders(origin: string | null): Record<string, string> {
  return {
    ...securityHeaders(origin),
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "600",
  };
}

function jsonResponse(
  payload: Record<string, unknown>,
  status: number,
  headers: Record<string, string>,
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...headers,
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

async function readBodyLimited(
  req: Request,
  maxBytes: number,
): Promise<{ tooLarge: boolean; text: string }> {
  const declaredLength = Number(req.headers.get("Content-Length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    return { tooLarge: true, text: "" };
  }

  if (!req.body) return { tooLarge: false, text: "" };

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return { tooLarge: true, text: "" };
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return {
    tooLarge: false,
    text: new TextDecoder("utf-8", { fatal: true }).decode(bytes),
  };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  const headers = corsHeaders(origin);

  if (origin && !allowedOrigins.has(origin)) {
    return new Response("Origem não permitida", {
      status: 403,
      headers: securityHeaders(null),
    });
  }

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, headers);
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return jsonResponse({ error: "Não autorizado" }, 401, headers);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const vapidPublicKey = Deno.env.get("VAPID_PUBLIC_KEY");
    if (!supabaseUrl || !anonKey || !vapidPublicKey) {
      return jsonResponse({ error: "Serviço temporariamente indisponível." }, 503, headers);
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: authError } = await authClient.auth.getUser();
    if (authError || !userData.user) {
      return jsonResponse({ error: "Sessão inválida" }, 401, headers);
    }

    const bodyRead = await readBodyLimited(req, 1024);
    if (bodyRead.tooLarge) {
      return jsonResponse({ error: "Requisição muito grande." }, 413, headers);
    }

    let body: unknown;
    try {
      body = JSON.parse(bodyRead.text);
    } catch {
      return jsonResponse({ error: "JSON inválido." }, 400, headers);
    }

    if (
      !body
      || typeof body !== "object"
      || Array.isArray(body)
      || Object.keys(body).length !== 1
      || (body as { action?: unknown }).action !== "get-public-key"
    ) {
      return jsonResponse({ error: "Ação não permitida." }, 400, headers);
    }

    return jsonResponse({ publicKey: vapidPublicKey }, 200, headers);
  } catch (error) {
    console.error("Falha na consulta da chave pública de notificações:", error);
    return jsonResponse({ error: "Falha ao consultar notificações." }, 500, headers);
  }
});
