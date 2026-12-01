// CONNECTOR SYNC ZOHO · Z1 — baja Zoho Books (contactos/ítems/facturas) + Zoho CRM (leads/cuentas/negocios/contactos)
// a un snapshot crudo en connector_import (connector_key='zoho'). Refresca el token (Zoho NO rota el refresh),
// descubre api_domain (region) y organization_id de Books. Reusa connector_sync_begin/import_batch/finish (genéricos).
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });

// Dominio accounts por DC derivado del api_domain (region-aware). Default .com.
function accountsBase(apiDomain: string): string {
  const m = /zohoapis(\.[a-z.]+?)(?:\/|$)/.exec(apiDomain || "");
  return `https://accounts.zoho${m ? m[1] : ".com"}`;
}
async function refresh(refreshTok: string, cid: string, csec: string, apiDomain: string): Promise<{ access: string; api: string }> {
  const u = new URL(`${accountsBase(apiDomain)}/oauth/v2/token`);
  u.searchParams.set("refresh_token", refreshTok); u.searchParams.set("client_id", cid);
  u.searchParams.set("client_secret", csec); u.searchParams.set("grant_type", "refresh_token");
  const r = await fetch(u.toString(), { method: "POST", headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(`refresh_${r.status}`);
  const d = await r.json() as any;
  if (!d.access_token) throw new Error(`refresh_${d.error ?? "invalid"}`);
  return { access: d.access_token, api: d.api_domain || apiDomain || "https://www.zohoapis.com" };
}
async function pullBooks(api: string, token: string, org: string, path: string, key: string, idf: string): Promise<{ external_id: string; payload: unknown }[]> {
  const out: { external_id: string; payload: unknown }[] = []; let page = 1;
  for (let i = 0; i < 50; i++) {
    const r = await fetch(`${api}/books/v3/${path}?organization_id=${org}&page=${page}&per_page=200`, { headers: { Authorization: `Zoho-oauthtoken ${token}` } });
    if (!r.ok) throw new Error(`books_${path}_${r.status}`);
    const d = await r.json() as any;
    const arr = (d?.[key] ?? []) as any[];
    for (const row of arr) out.push({ external_id: String(row[idf] ?? row.id ?? ""), payload: row });
    if (!d?.page_context?.has_more_page) break;
    page++;
  }
  return out;
}
async function pullCrm(api: string, token: string, mod: string): Promise<{ external_id: string; payload: unknown }[]> {
  const out: { external_id: string; payload: unknown }[] = []; let page = 1;
  for (let i = 0; i < 50; i++) {
    const r = await fetch(`${api}/crm/v2/${mod}?page=${page}&per_page=200`, { headers: { Authorization: `Zoho-oauthtoken ${token}` } }); // v2: no exige el param 'fields' (v6 sí → 400)
    if (r.status === 204) break; // módulo vacío
    if (!r.ok) throw new Error(`crm_${mod}_${r.status}`);
    const d = await r.json() as any;
    const arr = (d?.data ?? []) as any[];
    for (const row of arr) out.push({ external_id: String(row.id), payload: row });
    if (!d?.info?.more_records) break;
    page++;
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  let sessionId = ""; let sbService: any = null;
  try {
    const authz = req.headers.get("Authorization") ?? "";
    const sbUser = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: authz } } });
    const beginRes = await sbUser.rpc("connector_sync_begin", { p_key: "zoho" });
    const begin = beginRes.data as any;
    if (beginRes.error || !begin?.session_id) return json({ error: beginRes.error?.message ?? "no_autorizado" }, 403);
    sessionId = begin.session_id as string; const tenantId = begin.tenant_id as string;
    sbService = createClient(SUPABASE_URL, SERVICE);
    let cid = Deno.env.get("ZOHO_CLIENT_ID") ?? ""; let csec = Deno.env.get("ZOHO_CLIENT_SECRET") ?? "";
    if (!cid || !csec) {
      const c = (await sbService.rpc("connector_platform_app_creds", { p_key: "zoho" })).data as any;
      cid = cid || c?.client_id || ""; csec = csec || c?.client_secret || "";
    }
    if (!cid || !csec) throw new Error("Faltan las llaves de la app de Zoho (Configuración → Conectores → Zoho, superadmin).");
    const tok = (await sbService.rpc("connector_oauth_tokens", { p_tenant: tenantId, p_key: "zoho" })).data as any;
    if (!tok?.found || !tok.refresh) throw new Error("Conexión sin token válido: reconectá Zoho (Desconectar → Conectar).");
    let fresh;
    try { fresh = await refresh(tok.refresh, cid, csec, (tok.realm ?? "") as string); }
    catch (re) {
      const m = String((re as Error)?.message ?? re); const dead = /refresh_(400|401|invalid)/.test(m);
      if (dead) { try { await sbService.rpc("connector_mark_needs_reauth", { p_tenant: tenantId, p_key: "zoho" }); } catch { /* noop */ } }
      await sbService.rpc("connector_sync_finish", { p_session: sessionId, p_status: "error", p_counts: {}, p_error: dead ? "needs_reauth" : m.slice(0, 180) });
      return json({ ok: false, error: dead ? "needs_reauth" : m.slice(0, 180) }, dead ? 409 : 502);
    }
    const api = fresh.api;
    await sbService.rpc("connector_oauth_connected", { p_tenant_id: tenantId, p_key: "zoho", p_realm: api, p_access: fresh.access, p_refresh: tok.refresh, p_expires: new Date(Date.now() + 3600 * 1000).toISOString() });
    let org = ""; let orgNote = "";
    try {
      const o = await fetch(`${api}/books/v3/organizations`, { headers: { Authorization: `Zoho-oauthtoken ${fresh.access}` } });
      if (o.ok) { const od = await o.json() as any; org = String(od?.organizations?.[0]?.organization_id ?? ""); if (!org) orgNote = "books:sin_organizacion"; }
      else orgNote = `books:org_${o.status}`;
    } catch { orgNote = "books:org_error"; }
    const counts: Record<string, number> = {}; const failed: string[] = [];
    const booksEnts: [string, string, string, string][] = org
      ? [["contacts", "contacts", "contact_id", "books.contact"], ["items", "items", "item_id", "books.item"], ["invoices", "invoices", "invoice_id", "books.invoice"]]
      : [];
    for (const [path, key, idf, ent] of booksEnts) {
      try { const rows = await pullBooks(api, fresh.access, org, path, key, idf); await sbService.rpc("connector_import_batch", { p_tenant: tenantId, p_key: "zoho", p_session: sessionId, p_entity: ent, p_rows: rows }); counts[ent] = rows.length; }
      catch (e) { failed.push(`${ent}:${String((e as Error)?.message ?? e).slice(0, 50)}`); }
    }
    const crmMods: [string, string][] = [["Leads", "crm.leads"], ["Accounts", "crm.accounts"], ["Deals", "crm.deals"], ["Contacts", "crm.contacts"]];
    for (const [mod, ent] of crmMods) {
      try { const rows = await pullCrm(api, fresh.access, mod); await sbService.rpc("connector_import_batch", { p_tenant: tenantId, p_key: "zoho", p_session: sessionId, p_entity: ent, p_rows: rows }); counts[ent] = rows.length; }
      catch (e) { failed.push(`${ent}:${String((e as Error)?.message ?? e).slice(0, 50)}`); }
    }
    const allFailed = Object.keys(counts).length === 0;
    const status = allFailed ? "error" : (failed.length ? "partial" : "done");
    const note = [failed.join(" | "), orgNote].filter(Boolean).join(" · ");
    await sbService.rpc("connector_sync_finish", { p_session: sessionId, p_status: status, p_counts: counts, p_error: note });
    return json({ ok: !allFailed, session_id: sessionId, counts, status, failed, orgNote, org_found: !!org }, allFailed ? 502 : 200);
  } catch (e) {
    const msg = String((e as Error)?.message ?? e).slice(0, 180);
    if (sbService && sessionId) { try { await sbService.rpc("connector_sync_finish", { p_session: sessionId, p_status: "error", p_counts: {}, p_error: msg }); } catch { /* noop */ } }
    return json({ ok: false, error: msg }, 500);
  }
});
