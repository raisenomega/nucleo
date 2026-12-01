// Callback + START de OAuth de conectores (QuickBooks/Zoho) en modo PLATAFORMA: la app es UNA de la plataforma
// (client_id/secret en secretos del Edge: QB_CLIENT_ID/QB_CLIENT_SECRET, ZOHO_CLIENT_ID/ZOHO_CLIENT_SECRET).
// start → arma la URL de autorización (el usuario solo da clic y entra a SU cuenta). callback → intercambia el
// code por tokens y los guarda. Sin JWT en el callback (Intuit no manda) → deploy con --no-verify-jwt.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const CALLBACK_BASE = `${SUPABASE_URL || "https://ultwflbebsdhkphntjkw.supabase.co"}/functions/v1/connector-oauth`; // deriva del proyecto; re-registrar el redirect en Intuit solo si cambia el ref
const TOKEN_URL: Record<string, string> = {
  quickbooks: "https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer",
  zoho: "https://accounts.zoho.com/oauth/v2/token",
  google_workspace: "https://oauth2.googleapis.com/token",
  email_mailbox: "https://oauth2.googleapis.com/token",
};
const AUTHORIZE: Record<string, string> = {
  quickbooks: "https://appcenter.intuit.com/connect/oauth2",
  zoho: "https://accounts.zoho.com/oauth/v2/auth",
  google_workspace: "https://accounts.google.com/o/oauth2/v2/auth",
  email_mailbox: "https://accounts.google.com/o/oauth2/v2/auth",
};
const SCOPES: Record<string, string> = { quickbooks: "com.intuit.quickbooks.accounting", zoho: "ZohoBooks.fullaccess.all,ZohoCRM.modules.ALL,ZohoCRM.settings.READ", google_workspace: "openid email https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/contacts.readonly https://www.googleapis.com/auth/drive.metadata.readonly https://www.googleapis.com/auth/spreadsheets.readonly https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send", email_mailbox: "openid email https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send" };
const ENVP: Record<string, string> = { quickbooks: "QB", zoho: "ZOHO", google_workspace: "GOOGLE", email_mailbox: "GOOGLE" };
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version", "Access-Control-Allow-Methods": "POST, GET, OPTIONS" };

const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
function back(url: string, provider: string, ok: boolean, reason = ""): Response {
  const base = (url || "https://app.wudy.site").replace(/\/$/, "");
  const q = `tab=connectors&connector=${provider}&status=${ok ? "connected" : "error"}${reason ? `&reason=${encodeURIComponent(reason)}` : ""}`;
  return new Response(null, { status: 302, headers: { Location: `${base}/settings?${q}` } });
}

// email del id_token de Google (payload base64url). Si falla, "" → connected conserva el email tipeado.
function emailFromIdToken(idt?: string): string {
  try { if (!idt) return ""; const p = (idt.split(".")[1] ?? "").replace(/-/g, "+").replace(/_/g, "/"); return String(JSON.parse(atob(p.padEnd(Math.ceil(p.length / 4) * 4, "="))).email ?? ""); } catch { return ""; }
}
// Buzón conectado vía popup → página que se cierra sola (sin redirect por-dominio).
function htmlClose(msg: string): Response {
  return new Response(`<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;padding:2rem;text-align:center">${msg}<script>setTimeout(function(){window.close();},1200)</script></body>`, { status: 200, headers: { ...CORS, "content-type": "text/html; charset=utf-8" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    const url = new URL(req.url);
    const parts = url.pathname.split("/").filter(Boolean);
    const provider = parts[parts.length - 1];
    const isStart = parts.includes("start");
    const isRevoke = parts.includes("revoke");
    if (!TOKEN_URL[provider]) return json({ error: "proveedor no soportado" }, 400);
    let clientId = Deno.env.get(`${ENVP[provider]}_CLIENT_ID`) ?? "";
    let clientSecret = Deno.env.get(`${ENVP[provider]}_CLIENT_SECRET`) ?? "";
    if (!clientId || !clientSecret) { // fallback: llaves de la app guardadas por UI (Vault), a prueba de rotaciones de Supabase
      try {
        const c = (await createClient(SUPABASE_URL, SERVICE).rpc("connector_platform_app_creds", { p_key: provider === "email_mailbox" ? "google_workspace" : provider })).data as any;
        clientId = clientId || c?.client_id || ""; clientSecret = clientSecret || c?.client_secret || "";
      } catch { /* sin creds en DB: queda lo del entorno */ }
    }
    clientId = clientId.trim(); clientSecret = clientSecret.trim(); // un espacio/salto pegado rompe el secret (invalid_client_secret)

    if (isStart && provider === "email_mailbox") { // Buzón de departamento: crea pending (gate CEO en la RPC) + arma URL con login_hint.
      if (!clientId || !clientSecret) return json({ error: "app_global_no_configurada" }, 400);
      const authz = req.headers.get("Authorization") ?? "";
      const body = await req.json().catch(() => ({})) as any;
      const sbUser = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: authz } } });
      const created = (await sbUser.rpc("email_mailbox_create", { p_email: body.email ?? "", p_label: body.label ?? null })).data as any;
      if (!created?.state) return json({ error: "no_autorizado" }, 403);
      const u = new URL(AUTHORIZE[provider]);
      u.searchParams.set("client_id", clientId);
      u.searchParams.set("redirect_uri", `${CALLBACK_BASE}/google_workspace`);
      u.searchParams.set("response_type", "code");
      u.searchParams.set("scope", SCOPES[provider]);
      u.searchParams.set("state", created.state);
      u.searchParams.set("access_type", "offline");
      u.searchParams.set("prompt", "consent");
      if (body.email) u.searchParams.set("login_hint", String(body.email));
      return json({ authorize_url: u.toString() });
    }
    if (isStart) {
      if (!clientId || !clientSecret) return json({ error: "app_global_no_configurada" }, 400);
      const authz = req.headers.get("Authorization") ?? "";
      const body = await req.json().catch(() => ({})) as any;
      const sbUser = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: authz } } });
      const started = (await sbUser.rpc("connector_oauth_platform_start", { p_key: provider, p_return_url: body.return_url ?? "https://app.wudy.site" })).data as any;
      if (!started?.state) return json({ error: "no_autorizado" }, 403);
      const u = new URL(AUTHORIZE[provider]);
      u.searchParams.set("client_id", clientId);
      u.searchParams.set("redirect_uri", `${CALLBACK_BASE}/${provider}`);
      u.searchParams.set("response_type", "code");
      u.searchParams.set("scope", SCOPES[provider]);
      u.searchParams.set("state", started.state);
      if (provider === "zoho" || provider === "google_workspace") { u.searchParams.set("access_type", "offline"); u.searchParams.set("prompt", "consent"); } // offline+consent → garantiza refresh_token
      return json({ authorize_url: u.toString() });
    }

    if (isRevoke) {
      const authz = req.headers.get("Authorization") ?? "";
      const sbUser = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: authz } } });
      const rb = await sbUser.rpc("connector_oauth_revoke_begin", { p_key: provider });
      const d = rb.data as any;
      if (rb.error || !d?.ok) return json({ error: rb.error?.message ?? "no_autorizado" }, 403);
      const sb = createClient(SUPABASE_URL, SERVICE);
      const tenantId = d.tenant_id as string | undefined;
      let refresh = (d.refresh ?? "") as string; // compat: revoke_begin viejo devolvía el refresh; el nuevo da tenant_id
      try {
        if (!refresh && tenantId) refresh = ((await sb.rpc("connector_oauth_tokens", { p_tenant: tenantId, p_key: provider })).data as any)?.refresh ?? "";
        if (refresh && provider === "quickbooks" && clientId && clientSecret) {
          await fetch("https://developer.api.intuit.com/v2/oauth2/tokens/revoke", {
            method: "POST",
            headers: { "Authorization": `Basic ${btoa(`${clientId}:${clientSecret}`)}`, "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({ token: refresh }),
          });
        }
      } catch { /* Intuit caído/transitorio: igual desconectamos local abajo. La revocación es REQUERIDA por Intuit y se intenta siempre que haya creds (env o Vault, ya cargadas arriba). */ }
      try { if (tenantId) await sb.rpc("connector_oauth_disconnect", { p_tenant: tenantId, p_key: provider }); } catch { /* revoke_begin viejo ya desconectó local */ }
      return json({ ok: true });
    }

    const code = url.searchParams.get("code"); const state = url.searchParams.get("state"); const realmId = url.searchParams.get("realmId") ?? "";
    if (!code || !state) return new Response("faltan code/state", { status: 400 });
    const sb = createClient(SUPABASE_URL, SERVICE);
    const pend = (await sb.rpc("connector_oauth_pending", { p_state: state })).data as any;
    if (!pend?.found) {
      const mbx = (await sb.rpc("email_mailbox_pending", { p_state: state })).data as any; // ¿es la conexión de un buzón de depto?
      if (mbx?.found) {
        const b2 = new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: `${CALLBACK_BASE}/${provider}`, client_id: clientId, client_secret: clientSecret });
        const tok2 = await fetch(TOKEN_URL["email_mailbox"], { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" }, body: b2.toString() });
        const d2 = await tok2.json() as any;
        if (!tok2.ok || !d2.access_token || !d2.refresh_token) return htmlClose("No se pudo conectar el buzón / Could not connect the mailbox.");
        const exp2 = new Date(Date.now() + ((d2.expires_in ?? 3600) * 1000)).toISOString();
        await sb.rpc("email_mailbox_connected", { p_mailbox: mbx.mailbox_id, p_email: emailFromIdToken(d2.id_token), p_access: d2.access_token, p_refresh: d2.refresh_token, p_expires: exp2 });
        return htmlClose("✅ Buzón conectado · Mailbox connected. Puedes cerrar esta ventana.");
      }
      return new Response("state inválido o expirado", { status: 400 });
    }
    if (provider === "quickbooks" && !realmId) return back(pend.return_url, provider, false, "no_realm"); // sin compañía = conexión inválida
    const cid = clientId || pend.client_id; const csec = clientSecret || pend.client_secret; // global, o BYO de respaldo
    const b = new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: `${CALLBACK_BASE}/${provider}` });
    if (provider !== "quickbooks") { b.set("client_id", cid); b.set("client_secret", csec); } // Zoho/Google leen las creds del body
    const _h: Record<string, string> = { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" };
    if (provider === "quickbooks") _h["Authorization"] = `Basic ${btoa(`${cid}:${csec}`)}`; // solo QuickBooks usa Basic
    const tok = await fetch(TOKEN_URL[provider], { method: "POST", headers: _h, body: b.toString() });
    if (!tok.ok) { const t = await tok.text(); return back(pend.return_url, provider, false, `http_${tok.status}:${t.slice(0, 80)}`); }
    const data = await tok.json() as any;
    if (!data.access_token) {
      const _d = provider === "zoho" ? `:len${csec.length}${csec.startsWith("1000.") ? ":ES_EL_ID" : ""}` : ""; // diag: ¿el secret guardado es plausible o es el client_id por error?
      return back(pend.return_url, provider, false, `no_access_token:${String(data.error ?? "").slice(0, 40)}${_d}`);
    }
    if ((provider === "quickbooks" || provider === "zoho" || provider === "google_workspace") && !data.refresh_token) return back(pend.return_url, provider, false, "no_refresh_token"); // sin refresh no hay sync futura → NO marcar conectado
    const expires = new Date(Date.now() + ((data.expires_in ?? 3600) * 1000)).toISOString();
    const realm = provider === "zoho" ? (data.api_domain ?? "https://www.zohoapis.com") : realmId; // Zoho: guardamos el api_domain (region) en realm
    await sb.rpc("connector_oauth_connected", { p_tenant_id: pend.tenant_id, p_key: pend.connector_key, p_realm: realm, p_access: data.access_token, p_refresh: data.refresh_token ?? "", p_expires: expires });
    return back(pend.return_url, provider, true);
  } catch { return new Response("error", { status: 500 }); }
});
