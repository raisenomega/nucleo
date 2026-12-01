// CONNECTOR SYNC GOOGLE WORKSPACE · Z1 — baja eventos de Google Calendar (calendario primario) a connector_import
// (connector_key='google_workspace'). Refresca el token (Google NO rota el refresh). Reusa connector_sync_begin/
// import_batch/finish (genéricos). El reparto a Agenda (Z2) se mapea contra los payloads reales.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const KEY = "google_workspace";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });

async function refresh(refreshTok: string, cid: string, csec: string): Promise<string> {
  const b = new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshTok, client_id: cid, client_secret: csec });
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" }, body: b.toString() });
  if (!r.ok) throw new Error(`refresh_${r.status}`);
  const d = await r.json() as any;
  if (!d.access_token) throw new Error(`refresh_${d.error ?? "invalid"}`);
  return d.access_token as string;
}

async function pullCalendar(token: string): Promise<{ external_id: string; payload: unknown }[]> {
  const out: { external_id: string; payload: unknown }[] = []; let pageToken = "";
  for (let i = 0; i < 50; i++) { // 50 páginas × 250 = 12.5k eventos máx
    const u = new URL("https://www.googleapis.com/calendar/v3/calendars/primary/events");
    u.searchParams.set("maxResults", "250"); u.searchParams.set("singleEvents", "true");
    if (pageToken) u.searchParams.set("pageToken", pageToken);
    const r = await fetch(u.toString(), { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) throw new Error(`calendar_${r.status}`);
    const d = await r.json() as any;
    for (const ev of (d?.items ?? []) as any[]) out.push({ external_id: String(ev.id), payload: ev });
    pageToken = d?.nextPageToken ?? "";
    if (!pageToken) break;
  }
  return out;
}

async function pullDrive(token: string): Promise<{ external_id: string; payload: unknown }[]> {
  const out: { external_id: string; payload: unknown }[] = []; let pageToken = "";
  const fields = "nextPageToken,files(id,name,mimeType,size,modifiedTime,webViewLink,owners(displayName))";
  for (let i = 0; i < 50; i++) { // 50 páginas × 1000 = 50k archivos máx (solo metadata, sin contenido)
    const u = new URL("https://www.googleapis.com/drive/v3/files");
    u.searchParams.set("q", "trashed=false"); u.searchParams.set("pageSize", "1000"); u.searchParams.set("fields", fields);
    if (pageToken) u.searchParams.set("pageToken", pageToken);
    const r = await fetch(u.toString(), { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) throw new Error(`drive_${r.status}`);
    const d = await r.json() as any;
    for (const f of (d?.files ?? []) as any[]) out.push({ external_id: String(f.id), payload: f });
    pageToken = d?.nextPageToken ?? "";
    if (!pageToken) break;
  }
  return out;
}

async function pullContacts(token: string): Promise<{ external_id: string; payload: unknown }[]> {
  const out: { external_id: string; payload: unknown }[] = []; let pageToken = "";
  const fields = "names,emailAddresses,phoneNumbers,organizations,addresses";
  for (let i = 0; i < 50; i++) { // 50 páginas × 500 = 25k contactos máx
    const u = new URL("https://people.googleapis.com/v1/people/me/connections");
    u.searchParams.set("pageSize", "500"); u.searchParams.set("personFields", fields);
    if (pageToken) u.searchParams.set("pageToken", pageToken);
    const r = await fetch(u.toString(), { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) throw new Error(`contacts_${r.status}`);
    const d = await r.json() as any;
    for (const pe of (d?.connections ?? []) as any[]) out.push({ external_id: String(pe.resourceName), payload: pe });
    pageToken = d?.nextPageToken ?? "";
    if (!pageToken) break;
  }
  return out;
}

async function pullSheets(token: string): Promise<{ external_id: string; payload: unknown }[]> {
  const out: { external_id: string; payload: unknown }[] = []; const h = { Authorization: `Bearer ${token}` };
  const lu = new URL("https://www.googleapis.com/drive/v3/files");
  lu.searchParams.set("q", "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false");
  lu.searchParams.set("orderBy", "modifiedTime desc"); lu.searchParams.set("pageSize", "25");
  lu.searchParams.set("fields", "files(id,name,modifiedTime)");
  const lr = await fetch(lu.toString(), { headers: h });
  if (!lr.ok) throw new Error(`sheets_list_${lr.status}`);
  const files = ((await lr.json() as any)?.files ?? []) as any[];
  for (const f of files) { // genérico: primeras 25 hojas por fecha, 1er tab rango A1:Z200 (el reparto guiado va después)
    try {
      const vr = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${f.id}/values/A1:Z200`, { headers: h });
      if (!vr.ok) continue;
      const values = (await vr.json() as any)?.values ?? [];
      out.push({ external_id: String(f.id), payload: { id: f.id, name: f.name, modifiedTime: f.modifiedTime, values } });
    } catch { /* hoja ilegible → saltar */ }
  }
  return out;
}

async function pullGmail(token: string): Promise<{ external_id: string; payload: unknown }[]> {
  const out: { external_id: string; payload: unknown }[] = []; const h = { Authorization: `Bearer ${token}` };
  const lu = new URL("https://gmail.googleapis.com/gmail/v1/users/me/messages");
  lu.searchParams.set("maxResults", "50"); // muestra: 50 correos más recientes, solo metadata (De/Para/Asunto/Fecha + snippet), SIN cuerpo
  const lr = await fetch(lu.toString(), { headers: h });
  if (!lr.ok) throw new Error(`gmail_list_${lr.status}`);
  const ids = ((await lr.json() as any)?.messages ?? []) as any[];
  for (const m of ids) {
    try {
      const mu = new URL(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}`);
      mu.searchParams.set("format", "metadata");
      for (const hd of ["From", "To", "Subject", "Date"]) mu.searchParams.append("metadataHeaders", hd);
      const mr = await fetch(mu.toString(), { headers: h });
      if (!mr.ok) continue;
      const d = await mr.json() as any; const H: Record<string, string> = {};
      for (const x of (d?.payload?.headers ?? []) as any[]) H[String(x.name).toLowerCase()] = String(x.value ?? "");
      out.push({ external_id: String(d.id ?? m.id), payload: { id: d.id, threadId: d.threadId, from: H.from ?? "", to: H.to ?? "", subject: H.subject ?? "", date: H.date ?? "", snippet: d.snippet ?? "", labelIds: d.labelIds ?? [] } });
    } catch { /* mensaje ilegible → saltar */ }
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  let sessionId = ""; let sbService: any = null;
  try {
    const authz = req.headers.get("Authorization") ?? "";
    const sbUser = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: authz } } });
    const beginRes = await sbUser.rpc("connector_sync_begin", { p_key: KEY });
    const begin = beginRes.data as any;
    if (beginRes.error || !begin?.session_id) return json({ error: beginRes.error?.message ?? "no_autorizado" }, 403);
    sessionId = begin.session_id as string; const tenantId = begin.tenant_id as string;
    sbService = createClient(SUPABASE_URL, SERVICE);
    let cid = Deno.env.get("GOOGLE_CLIENT_ID") ?? ""; let csec = Deno.env.get("GOOGLE_CLIENT_SECRET") ?? "";
    if (!cid || !csec) {
      const c = (await sbService.rpc("connector_platform_app_creds", { p_key: KEY })).data as any;
      cid = cid || c?.client_id || ""; csec = csec || c?.client_secret || "";
    }
    if (!cid || !csec) throw new Error("Faltan las llaves de la app de Google (Configuración → Conectores → Google Workspace, superadmin).");
    const tok = (await sbService.rpc("connector_oauth_tokens", { p_tenant: tenantId, p_key: KEY })).data as any;
    if (!tok?.found || !tok.refresh) throw new Error("Conexión sin token válido: reconectá Google (Desconectar → Conectar).");
    let access = "";
    try { access = await refresh(tok.refresh, cid, csec); }
    catch (re) {
      const m = String((re as Error)?.message ?? re); const dead = /refresh_(400|401|invalid)/.test(m);
      if (dead) { try { await sbService.rpc("connector_mark_needs_reauth", { p_tenant: tenantId, p_key: KEY }); } catch { /* noop */ } }
      await sbService.rpc("connector_sync_finish", { p_session: sessionId, p_status: "error", p_counts: {}, p_error: dead ? "needs_reauth" : m.slice(0, 180) });
      return json({ ok: false, error: dead ? "needs_reauth" : m.slice(0, 180) }, dead ? 409 : 502);
    }
    await sbService.rpc("connector_oauth_connected", { p_tenant_id: tenantId, p_key: KEY, p_realm: "", p_access: access, p_refresh: tok.refresh, p_expires: new Date(Date.now() + 3600 * 1000).toISOString() });
    const counts: Record<string, number> = {}; const failed: string[] = [];
    try {
      const rows = await pullCalendar(access);
      await sbService.rpc("connector_import_batch", { p_tenant: tenantId, p_key: KEY, p_session: sessionId, p_entity: "calendar.events", p_rows: rows });
      counts["calendar.events"] = rows.length;
    } catch (e) { failed.push(`calendar.events:${String((e as Error)?.message ?? e).slice(0, 60)}`); }
    try {
      const rows = await pullContacts(access);
      await sbService.rpc("connector_import_batch", { p_tenant: tenantId, p_key: KEY, p_session: sessionId, p_entity: "people.connections", p_rows: rows });
      counts["people.connections"] = rows.length;
    } catch (e) { failed.push(`people.connections:${String((e as Error)?.message ?? e).slice(0, 60)}`); }
    try {
      const rows = await pullDrive(access);
      await sbService.rpc("connector_import_batch", { p_tenant: tenantId, p_key: KEY, p_session: sessionId, p_entity: "drive.files", p_rows: rows });
      counts["drive.files"] = rows.length;
    } catch (e) { failed.push(`drive.files:${String((e as Error)?.message ?? e).slice(0, 60)}`); }
    try {
      const rows = await pullSheets(access);
      await sbService.rpc("connector_import_batch", { p_tenant: tenantId, p_key: KEY, p_session: sessionId, p_entity: "sheets.values", p_rows: rows });
      counts["sheets.values"] = rows.length;
    } catch (e) { failed.push(`sheets.values:${String((e as Error)?.message ?? e).slice(0, 60)}`); }
    try {
      const rows = await pullGmail(access);
      await sbService.rpc("connector_import_batch", { p_tenant: tenantId, p_key: KEY, p_session: sessionId, p_entity: "gmail.messages", p_rows: rows });
      counts["gmail.messages"] = rows.length;
    } catch (e) { failed.push(`gmail.messages:${String((e as Error)?.message ?? e).slice(0, 60)}`); }
    const allFailed = Object.keys(counts).length === 0;
    const status = allFailed ? "error" : (failed.length ? "partial" : "done");
    await sbService.rpc("connector_sync_finish", { p_session: sessionId, p_status: status, p_counts: counts, p_error: failed.join(" | ") });
    return json({ ok: !allFailed, session_id: sessionId, counts, status, failed }, allFailed ? 502 : 200);
  } catch (e) {
    const msg = String((e as Error)?.message ?? e).slice(0, 180);
    if (sbService && sessionId) { try { await sbService.rpc("connector_sync_finish", { p_session: sessionId, p_status: "error", p_counts: {}, p_error: msg }); } catch { /* noop */ } }
    return json({ ok: false, error: msg }, 500);
  }
});
