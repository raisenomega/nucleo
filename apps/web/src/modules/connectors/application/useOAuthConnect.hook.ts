import { supabase } from "@shared/lib/supabase";

// Inicia el handshake OAuth de un conector: guarda client_id/secret (→ Vault vía RPC) con un state nonce,
// y redirige al proveedor para el consentimiento. El callback lo completa el Edge `connector-oauth`.
const REDIRECT_BASE = "https://ultwflbebsdhkphntjkw.supabase.co/functions/v1/connector-oauth";
const AUTHORIZE: Record<string, string> = {
  quickbooks: "https://appcenter.intuit.com/connect/oauth2",
  zoho: "https://accounts.zoho.com/oauth/v2/auth",
};
const SCOPES: Record<string, string> = {
  quickbooks: "com.intuit.quickbooks.accounting",
  zoho: "ZohoBooks.fullaccess.all",
};

export function useOAuthConnect() {
  const start = async (key: string, clientId: string, clientSecret: string): Promise<boolean> => {
    const state = crypto.randomUUID();
    const { error } = await supabase.rpc("connector_oauth_start", {
      p_key: key, p_client_id: clientId, p_client_secret: clientSecret, p_state: state, p_return_url: window.location.origin,
    });
    if (error) return false;
    const u = new URL(AUTHORIZE[key]);
    u.searchParams.set("client_id", clientId);
    u.searchParams.set("redirect_uri", `${REDIRECT_BASE}/${key}`);
    u.searchParams.set("response_type", "code");
    u.searchParams.set("scope", SCOPES[key] ?? "");
    u.searchParams.set("state", state);
    if (key === "zoho") u.searchParams.set("access_type", "offline");
    window.location.href = u.toString();
    return true;
  };
  return { start };
}
