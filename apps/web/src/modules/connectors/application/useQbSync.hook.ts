import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { fnErrorMessage, friendlyConnErr } from "@connectors/application/fnError";

// Estado de la última sync + acción de sincronizar (invoca el Edge connector-sync). Surface del error REAL del Edge.
export type SyncResult = { status: string; counts: Record<string, number>; error?: string | null; finished_at?: string | null };

export function useQbSync(es: boolean) {
  const [latest, setLatest] = useState<SyncResult | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [err, setErr] = useState("");
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const load = useCallback(async () => {
    const { data } = await supabase.rpc("connector_sync_latest", { p_key: "quickbooks" });
    if (alive.current) setLatest((data as SyncResult | null) ?? null);
  }, []);
  useEffect(() => { void load(); }, [load]);
  const sync = useCallback(async () => {
    setSyncing(true); setErr("");
    const { data, error } = await supabase.functions.invoke("connector-sync", { body: { provider: "quickbooks" } });
    let res = data as { ok?: boolean; error?: string } | null;
    if (error) { const m = await fnErrorMessage(error); res = { ok: false, error: m }; }
    if (error || !res?.ok) {
      setErr(res?.error ? friendlyConnErr(res.error, es) : (es ? "No se pudo sincronizar (sin detalle del servidor)." : "Sync failed (no server detail)."));
      if (alive.current) setSyncing(false); return;
    }
    await load(); if (alive.current) setSyncing(false);
  }, [load, es]);
  return { latest, syncing, err, sync };
}
