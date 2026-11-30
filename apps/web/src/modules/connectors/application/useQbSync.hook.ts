import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { fnErrorMessage, friendlyConnErr } from "@connectors/application/fnError";

// Sincroniza (invoca el Edge connector-sync = respaldo) y en el MISMO flujo reparte a los departamentos de núcleo
// (connector_map_run, con el JWT del CEO; idempotente). Un solo botón hace todo: backup + reparto.
export type SyncResult = { status: string; counts: Record<string, number>; error?: string | null; finished_at?: string | null };
export type MapResult = { customers?: number; items?: number; invoices?: number };

export function useQbSync(es: boolean) {
  const [latest, setLatest] = useState<SyncResult | null>(null);
  const [mapped, setMapped] = useState<MapResult | null>(null);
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
    setSyncing(true); setErr(""); setMapped(null);
    const { data, error } = await supabase.functions.invoke("connector-sync", { body: { provider: "quickbooks" } });
    let res = data as { ok?: boolean; error?: string } | null;
    if (error) { const m = await fnErrorMessage(error); res = { ok: false, error: m }; }
    if (error || !res?.ok) { setErr(res?.error ? friendlyConnErr(res.error, es) : (es ? "No se pudo sincronizar." : "Sync failed.")); if (alive.current) setSyncing(false); return; }
    const { data: md, error: me } = await supabase.rpc("connector_map_run", { p_key: "quickbooks" });
    if (me) { setErr(friendlyConnErr(me.message, es)); if (alive.current) setSyncing(false); return; }
    if (alive.current) setMapped((md as MapResult | null) ?? null);
    await load(); if (alive.current) setSyncing(false);
  }, [load, es]);
  return { latest, mapped, syncing, err, sync };
}
