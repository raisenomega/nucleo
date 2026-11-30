import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

// Estado de la última sincronización + acción de sincronizar (invoca el Edge connector-sync).
export type SyncResult = { status: string; counts: Record<string, number>; error?: string | null; finished_at?: string | null };

export function useQbSync() {
  const [latest, setLatest] = useState<SyncResult | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [err, setErr] = useState("");
  const load = useCallback(() => {
    void supabase.rpc("connector_sync_latest", { p_key: "quickbooks" }).then(({ data }) => setLatest((data as SyncResult | null) ?? null));
  }, []);
  useEffect(() => { load(); }, [load]);
  const sync = useCallback(async () => {
    setSyncing(true); setErr("");
    const { data, error } = await supabase.functions.invoke("connector-sync", { body: { provider: "quickbooks" } });
    let res = data as { ok?: boolean; error?: string } | null;
    // En error HTTP (Edge devuelve 4xx/5xx) supabase-js deja el cuerpo en error.context, no en data: lo leemos.
    if (error) { try { res = (await (error as { context?: Response }).context?.json()) ?? res; } catch { /* sin cuerpo */ } }
    if (error || !res?.ok) { setErr(res?.error ? `Error: ${res.error}` : "No se pudo sincronizar (sin detalle del servidor). Revisá la conexión y las credenciales del conector."); setSyncing(false); return; }
    load(); setSyncing(false);
  }, [load]);
  return { latest, syncing, err, sync };
}
