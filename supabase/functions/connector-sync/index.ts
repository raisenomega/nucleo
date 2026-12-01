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
async function pull(realm: string, token: string, ent: string, base: string): Promise<{ rows: { external_id: string; payload: unknown }[]; truncated: boolean }> {
  const rows: { external_id: string; payload: unknown }[] = []; let start = 1; const page = 1000; let truncated = false;
  for (let i = 0; i < 50; i++) { // 50 × 1000 = 50k/entidad; si aún no termina → truncated (honesto, no 'done' falso)
    const q = encodeURIComponent(`SELECT * FROM ${ent} STARTPOSITION ${start} MAXRESULTS ${page}`);
    const r = await fetch(`${base}/v3/company/${realm}/query?query=${q}&minorversion=${MINOR}`, { headers: { "Authorization": `Bearer ${token}`, "Accept": "application/json" } });
    if (!r.ok) throw new Error(`${ent}_${r.status}:${(await r.text()).slice(0, 120)}`);
    const d = await r.json() as any;
    const arr = (d?.QueryResponse?.[ent] ?? []) as any[];
    for (const row of arr) rows.push({ external_id: String(row.Id), payload: row });
    if (arr.length < page) break;
    start += page;
    if (i === 49) truncated = true;
  }
  return { rows, truncated };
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
    let fresh;
    try {
      fresh = await refresh(tok.refresh, cid, csec);
    } catch (re) {
      // Token muerto/rotado (invalid_grant). Marcar needs_reauth para que el panel deje de MENTIR "conectado"
      // y ofrezca Reconectar. Solo ante 400/401 (no 5xx transitorio de Intuit).
      const m = String((re as Error)?.message ?? re); const dead = /refresh_(400|401)/.test(m);
      if (dead) { try { await sbService.rpc("connector_mark_needs_reauth", { p_tenant: tenantId, p_key: provider }); } catch { /* noop */ } }
      await sbService.rpc("connector_sync_finish", { p_session: sessionId, p_status: "error", p_counts: {}, p_error: dead ? "needs_reauth" : m.slice(0, 180) });
      return json({ ok: false, error: dead ? "needs_reauth" : m.slice(0, 180) }, dead ? 409 : 502);
    }
    await sbService.rpc("connector_oauth_connected", { p_tenant_id: tenantId, p_key: provider, p_realm: realm, p_access: fresh.access, p_refresh: fresh.refresh, p_expires: fresh.expires });
    const counts: Record<string, number> = {}; const failed: string[] = []; const truncated: string[] = [];
    for (const ent of QB_ENTITIES) {
      try {
        const res = await pull(realm, fresh.access, ent, apiBase); // un error por-entidad NO aborta el resto
        await sbService.rpc("connector_import_batch", { p_tenant: tenantId, p_key: provider, p_session: sessionId, p_entity: ent, p_rows: res.rows });
        counts[ent] = res.rows.length;
        if (res.truncated) truncated.push(ent);
      } catch (pe) {
        failed.push(`${ent}:${String((pe as Error)?.message ?? pe).slice(0, 60)}`);
      }
    }
    const allFailed = failed.length === QB_ENTITIES.length;
    const status = allFailed ? "error" : (failed.length || truncated.length ? "partial" : "done");
    const note = [failed.length ? `fallaron: ${failed.join(" | ")}` : "", truncated.length ? `truncadas: ${truncated.join(", ")}` : ""].filter(Boolean).join(" · ");
    await sbService.rpc("connector_sync_finish", { p_session: sessionId, p_status: status, p_counts: counts, p_error: note });
    return json({ ok: !allFailed, session_id: sessionId, counts, status, failed, truncated }, allFailed ? 502 : 200);
  } catch (e) {
    const msg = String((e as Error)?.message ?? e).slice(0, 180);
    if (sbService && sessionId) { try { await sbService.rpc("connector_sync_finish", { p_session: sessionId, p_status: "error", p_counts: {}, p_error: msg }); } catch { /* noop */ } }
    return json({ ok: false, error: msg }, 500);
  }
});
