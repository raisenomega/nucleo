import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

// Llaves de la app de PLATAFORMA de un conector (superadmin): estado (¿configurada?) + guardar. El secret va a Vault
// vía RPC; nunca vuelve al navegador. El Edge las lee con fallback a env → sobreviven a rotaciones de Supabase.
export type AppStatus = { configured: boolean; client_id_hint: string | null; api_base: string | null };

export function useConnectorApp(key: string) {
  const [status, setStatus] = useState<AppStatus | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const load = useCallback(() => {
    void supabase.rpc("connector_platform_app_status", { p_key: key }).then(({ data }) => setStatus((data as AppStatus | null) ?? null));
  }, [key]);
  useEffect(() => { load(); }, [load]);
  const save = useCallback(async (clientId: string, clientSecret: string, apiBase: string) => {
    setSaving(true); setMsg("");
    const { data, error } = await supabase.rpc("set_connector_platform_app",
      { p_key: key, p_client_id: clientId, p_client_secret: clientSecret, p_api_base: apiBase });
    setSaving(false);
    if (error || !(data as { ok?: boolean } | null)?.ok) { setMsg(error?.message ?? "No se pudo guardar"); return false; }
    setMsg("ok"); load(); return true;
  }, [key, load]);
  return { status, saving, msg, save };
}
