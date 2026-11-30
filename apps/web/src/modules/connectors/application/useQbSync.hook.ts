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
    const res = data as { ok?: boolean; error?: string } | null;
    if (error || !res?.ok) { setErr(res?.error ? `Error: ${res.error}` : "No se pudo sincronizar."); setSyncing(false); return; }
    load(); setSyncing(false);
  }, [load]);
  return { latest, syncing, err, sync };
}
