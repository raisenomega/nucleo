// CORS con allowlist dinámico multi-tenant, FAIL-OPEN (SEC-2, auditoría 2026-12-06).
// Reemplaza el `Access-Control-Allow-Origin: "*"` de las edge functions por un eco del Origin SOLO cuando es
// legítimo: un host de plataforma, o `app.{primary_domain}` / `{primary_domain}` de un tenant real. El panel
// autenticado (que llama estas funciones) siempre corre en `app.{primary_domain}`, así que el tráfico legítimo
// SIEMPRE resuelve → nunca se rompe un tenant. Ante CUALQUIER duda (sin Origin, Origin no parseable, o error de
// DB) hace fail-open (eco del Origin) para que el peor caso sea "igual que hoy", nunca peor. Solo un origen
// foráneo con la DB sana se queda SIN header → el navegador bloquea la lectura cross-origin (la mejora real).
// La autenticación sigue siendo por JWT en el header, así que esto es defensa-en-profundidad, no el único control.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const PLATFORM = new Set([
  "nucleoraisen.com", "www.nucleoraisen.com", "app.nucleoraisen.com",
  "nucleo-blush.vercel.app", "localhost", "127.0.0.1",
]);
const ALLOW_HEADERS = "authorization, x-client-info, apikey, content-type, x-supabase-api-version";

export async function corsHeaders(req: Request, methods = "POST, OPTIONS"): Promise<Record<string, string>> {
  const base: Record<string, string> = { "Access-Control-Allow-Headers": ALLOW_HEADERS, "Access-Control-Allow-Methods": methods, "Vary": "Origin" };
  const origin = req.headers.get("origin");
  if (!origin) return base; // petición no-browser (server-to-server / callback): CORS no aplica.
  let host = "";
  try { host = new URL(origin).hostname.toLowerCase(); } catch { return base; }
  if (PLATFORM.has(host)) { base["Access-Control-Allow-Origin"] = origin; return base; }
  const bare = host.replace(/^app\./, "").replace(/^www\./, "");
  try {
    const svc = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const { data, error } = await svc.from("tenants").select("id").in("primary_domain", [bare, host]).limit(1);
    if (error) { base["Access-Control-Allow-Origin"] = origin; return base; } // fail-open ante error de DB
    if (data && data.length > 0) base["Access-Control-Allow-Origin"] = origin; // tenant real → permitido
    return base; // origen foráneo con DB sana: SIN Allow-Origin → el navegador bloquea.
  } catch { base["Access-Control-Allow-Origin"] = origin; return base; } // fail-open ante excepción
}
