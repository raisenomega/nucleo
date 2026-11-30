// Callback OAuth de conectores (QuickBooks/Zoho). Intuit/Zoho redirige acá tras el consentimiento del usuario
// (sin JWT → deploy con --no-verify-jwt). Intercambia el `code` por tokens usando el client_secret del Vault
// y los guarda (connector_oauth_connected). Luego redirige al usuario de vuelta a la app.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const TOKEN_URL: Record<string, string> = {
  quickbooks: "https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer",
  zoho: "https://accounts.zoho.com/oauth/v2/token",
};

// URL base del callback = debe coincidir EXACTO con el redirect_uri registrado en Intuit/Zoho y con el de la
// autorización. Se hardcodea (no se deriva del path, que Supabase puede recortar y romper el match).
const CALLBACK_BASE = "https://ultwflbebsdhkphntjkw.supabase.co/functions/v1/connector-oauth";

function back(url: string, provider: string, ok: boolean, reason = ""): Response {
  const base = (url || "https://app.wudy.site").replace(/\/$/, "");
  const q = `tab=connectors&connector=${provider}&status=${ok ? "connected" : "error"}${reason ? `&reason=${encodeURIComponent(reason)}` : ""}`;
  return new Response(null, { status: 302, headers: { Location: `${base}/settings?${q}` } });
}

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const provider = url.pathname.split("/").filter(Boolean).pop() ?? "";
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const realmId = url.searchParams.get("realmId") ?? "";
    if (!TOKEN_URL[provider]) return new Response("proveedor no soportado", { status: 400 });
    if (!code || !state) return new Response("faltan code/state", { status: 400 });

    const sb = createClient(SUPABASE_URL, SERVICE);
    const pend = (await sb.rpc("connector_oauth_pending", { p_state: state })).data as any;
    if (!pend?.found) return new Response("state inválido o expirado", { status: 400 });

    const redirectUri = `${CALLBACK_BASE}/${provider}`; // EXACTO al registrado + al de la autorización
    const basic = btoa(`${pend.client_id}:${pend.client_secret}`);
    const body = new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri });
    const tok = await fetch(TOKEN_URL[provider], {
      method: "POST",
      headers: { "Authorization": `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" },
      body: body.toString(),
    });
    if (!tok.ok) { const t = await tok.text(); return back(pend.return_url, provider, false, `http_${tok.status}:${t.slice(0, 80)}`); }
    const data = await tok.json() as any;
    if (!data.access_token) return back(pend.return_url, provider, false, "no_access_token");
    const expires = new Date(Date.now() + ((data.expires_in ?? 3600) * 1000)).toISOString();
    await sb.rpc("connector_oauth_connected", {
      p_tenant_id: pend.tenant_id, p_key: pend.connector_key, p_realm: realmId,
      p_access: data.access_token, p_refresh: data.refresh_token ?? "", p_expires: expires,
    });
    return back(pend.return_url, provider, true);
  } catch {
    return new Response("error", { status: 500 });
  }
});
