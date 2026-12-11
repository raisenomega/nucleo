// CORS con allowlist dinámico multi-tenant, FAIL-CLOSED (SEC-2, auditoría 2026-12-06; Gap 5, 2026-12-11).
// Reemplaza el `Access-Control-Allow-Origin: "*"` de las edge functions por un eco del Origin SOLO cuando es
// legítimo: un host de plataforma, o `app.{primary_domain}` / `{primary_domain}` de un tenant real. El panel
// autenticado (que llama estas funciones) siempre corre en `app.{primary_domain}`; los hosts de PLATAFORMA se
// resuelven ANTES del lookup de DB (set estático), así que el panel nunca se rompe por un outage de DB.
// FAIL-CLOSED (fail-safe por defecto): ante error/excepción de DB u Origin no parseable NO se eco-a el Origin →
// sin Allow-Origin, el navegador bloquea la lectura cross-origin. Un tenant con dominio PROPIO que choque con un
// outage de DB pierde cross-origin hasta que la DB vuelva (el resto de la función tampoco opera sin DB).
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
    if (error) return base; // fail-closed ante error de DB: SIN Allow-Origin.
    if (data && data.length > 0) base["Access-Control-Allow-Origin"] = origin; // tenant real → permitido
    return base; // origen foráneo (o sin match): SIN Allow-Origin → el navegador bloquea.
  } catch { return base; } // fail-closed ante excepción: SIN Allow-Origin.
}
