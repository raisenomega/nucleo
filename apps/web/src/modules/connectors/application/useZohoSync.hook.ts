import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { fnErrorMessage, friendlyConnErr } from "@connectors/application/fnError";

// Z1: un botón "Sincronizar" baja el respaldo crudo de Zoho (Books + CRM) a connector_import (sin reparto aún).
export type ZohoSyncResult = { status: string; counts: Record<string, number>; error?: string | null; finished_at?: string | null };
export type ZohoMapResult = { accounts?: number; contacts?: number; leads?: number; deals?: number };

export function useZohoSync(es: boolean) {
  const [latest, setLatest] = useState<ZohoSyncResult | null>(null);
  const [mapped, setMapped] = useState<ZohoMapResult | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [err, setErr] = useState("");
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const load = useCallback(async () => {
    const { data } = await supabase.rpc("connector_sync_latest", { p_key: "zoho" });
    if (alive.current) setLatest((data as ZohoSyncResult | null) ?? null);
  }, []);
  useEffect(() => { void load(); }, [load]);
  const sync = useCallback(async () => {
    setSyncing(true); setErr(""); setMapped(null);
    const { data, error } = await supabase.functions.invoke("connector-sync-zoho", { body: { provider: "zoho" } });
    let res = data as { ok?: boolean; error?: string } | null;
    if (error) { const m = await fnErrorMessage(error); res = { ok: false, error: m }; }
    if (error || !res?.ok) { setErr(res?.error ? friendlyConnErr(res.error, es) : (es ? "No se pudo sincronizar." : "Sync failed.")); if (alive.current) setSyncing(false); return; }
    const { data: md, error: me } = await supabase.rpc("connector_map_run_zoho", { p_key: "zoho" }); // Z2: reparto a Clientes
    if (me) { setErr(friendlyConnErr(me.message, es)); if (alive.current) setSyncing(false); return; }
    if (alive.current) setMapped((md as ZohoMapResult | null) ?? null);
    await load(); if (alive.current) setSyncing(false);
  }, [load, es]);
  return { latest, mapped, syncing, err, sync };
}
