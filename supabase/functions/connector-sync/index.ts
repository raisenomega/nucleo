// CONNECTOR SYNC · R3c — baja la empresa de QuickBooks a un snapshot crudo (respaldo) en connector_import.
// Refresca el token (vence 1h) al inicio, pagina la Query API y guarda por lote. Lo llama el frontend con JWT.
// Base de API: QB_API_BASE (sandbox por defecto; en producción = https://quickbooks.api.intuit.com).
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const QB_TOKEN = "https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer";
const QB_ENTITIES = ["Customer", "Invoice", "Item", "Vendor", "Bill", "Payment", "Account"];
const MINOR = "73";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });

// Refresca el access token con el refresh (QuickBooks rota el refresh; se guarda el nuevo).
async function refresh(refreshTok: string, cid: string, csec: string): Promise<{ access: string; refresh: string; expires: string }> {
  const r = await fetch(QB_TOKEN, {
    method: "POST",
    headers: { "Authorization": `Basic ${btoa(`${cid}:${csec}`)}`, "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshTok }).toString(),
  });
  if (!r.ok) throw new Error(`refresh_${r.status}`);
  const d = await r.json() as any;
  return { access: d.access_token, refresh: d.refresh_token ?? refreshTok, expires: new Date(Date.now() + ((d.expires_in ?? 3600) * 1000)).toISOString() };
}

// Pagina la Query API de QuickBooks para UNA entidad. Devuelve {external_id, payload} crudo.
async function pull(realm: string, token: string, ent: string, base: string): Promise<{ external_id: string; payload: unknown }[]> {
  const out: { external_id: string; payload: unknown }[] = []; let start = 1; const page = 200;
  for (let i = 0; i < 15; i++) {
    const q = encodeURIComponent(`SELECT * FROM ${ent} STARTPOSITION ${start} MAXRESULTS ${page}`);
    const r = await fetch(`${base}/v3/company/${realm}/query?query=${q}&minorversion=${MINOR}`, { headers: { "Authorization": `Bearer ${token}`, "Accept": "application/json" } });
    if (!r.ok) throw new Error(`${ent}_${r.status}:${(await r.text()).slice(0, 120)}`);
    const d = await r.json() as any;
    const arr = (d?.QueryResponse?.[ent] ?? []) as any[];
    for (const row of arr) out.push({ external_id: String(row.Id), payload: row });
    if (arr.length < page) break;
    start += page;
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  let sessionId = ""; let sbService: any = null;
  try {
    const authz = req.headers.get("Authorization") ?? "";
    const body = await req.json().catch(() => ({})) as any;
    const provider = (body.provider ?? "quickbooks") as string;
    if (provider !== "quickbooks") return json({ error: "proveedor no soportado" }, 400);
    const sbUser = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: authz } } });
    const beginRes = await sbUser.rpc("connector_sync_begin", { p_key: provider });
    const begin = beginRes.data as any;
    if (beginRes.error || !begin?.session_id) return json({ error: beginRes.error?.message ?? "no_autorizado" }, 403);
    sessionId = begin.session_id as string; const tenantId = begin.tenant_id as string;
    sbService = createClient(SUPABASE_URL, SERVICE);
    // Credenciales de la app: entorno, con fallback a las llaves guardadas por UI (Vault) → a prueba de rotaciones.
    let cid = Deno.env.get("QB_CLIENT_ID") ?? ""; let csec = Deno.env.get("QB_CLIENT_SECRET") ?? ""; let base = Deno.env.get("QB_API_BASE") ?? "";
    if (!cid || !csec || !base) {
      const c = (await sbService.rpc("connector_platform_app_creds", { p_key: provider })).data as any;
      cid = cid || c?.client_id || ""; csec = csec || c?.client_secret || ""; base = base || c?.api_base || "";
    }
    if (!cid || !csec) throw new Error("Faltan las llaves de la app de QuickBooks (Configuración → Conectores → QuickBooks, superadmin).");
    const apiBase = base || "https://sandbox-quickbooks.api.intuit.com";
    const tok = (await sbService.rpc("connector_oauth_tokens", { p_tenant: tenantId, p_key: provider })).data as any;
    if (!tok?.found || !tok.refresh) throw new Error("Conexión sin token válido: reconectá QuickBooks (Desconectar → Conectar).");
    const realm = tok.realm as string;
    const fresh = await refresh(tok.refresh, cid, csec);
    await sbService.rpc("connector_oauth_connected", { p_tenant_id: tenantId, p_key: provider, p_realm: realm, p_access: fresh.access, p_refresh: fresh.refresh, p_expires: fresh.expires });
    const counts: Record<string, number> = {};
    for (const ent of QB_ENTITIES) {
      const rows = await pull(realm, fresh.access, ent, apiBase);
      await sbService.rpc("connector_import_batch", { p_tenant: tenantId, p_key: provider, p_session: sessionId, p_entity: ent, p_rows: rows });
      counts[ent] = rows.length;
    }
    await sbService.rpc("connector_sync_finish", { p_session: sessionId, p_status: "done", p_counts: counts, p_error: "" });
    return json({ ok: true, session_id: sessionId, counts });
  } catch (e) {
    const msg = String((e as Error)?.message ?? e).slice(0, 180);
    if (sbService && sessionId) { try { await sbService.rpc("connector_sync_finish", { p_session: sessionId, p_status: "error", p_counts: {}, p_error: msg }); } catch { /* noop */ } }
    return json({ ok: false, error: msg }, 500);
  }
});
