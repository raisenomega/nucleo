import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { fnErrorMessage, friendlyConnErr } from "@connectors/application/fnError";

// GW-Z1: un botón "Sincronizar" baja el respaldo crudo de Google Calendar a connector_import (sin reparto aún).
export type GoogleSyncResult = { status: string; counts: Record<string, number>; error?: string | null; finished_at?: string | null };
export type GoogleMapResult = { events?: number; contacts?: number };

export function useGoogleSync(es: boolean) {
  const [latest, setLatest] = useState<GoogleSyncResult | null>(null);
  const [mapped, setMapped] = useState<GoogleMapResult | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [err, setErr] = useState("");
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const load = useCallback(async () => {
    const { data } = await supabase.rpc("connector_sync_latest", { p_key: "google_workspace" });
    if (alive.current) setLatest((data as GoogleSyncResult | null) ?? null);
  }, []);
  useEffect(() => { void load(); }, [load]);
  const sync = useCallback(async () => {
    setSyncing(true); setErr(""); setMapped(null);
    const { data, error } = await supabase.functions.invoke("connector-sync-google", { body: {} });
    let res = data as { ok?: boolean; error?: string } | null;
    if (error) { const m = await fnErrorMessage(error); res = { ok: false, error: m }; }
    if (error || !res?.ok) { setErr(res?.error ? friendlyConnErr(res.error, es) : (es ? "No se pudo sincronizar." : "Sync failed.")); if (alive.current) setSyncing(false); return; }
    const { data: md, error: me } = await supabase.rpc("connector_map_run_google", { p_key: "google_workspace" }); // Z2: reparto a Agenda
    if (me) { setErr(friendlyConnErr(me.message, es)); if (alive.current) setSyncing(false); return; }
    if (alive.current) setMapped((md as GoogleMapResult | null) ?? null);
    await load(); if (alive.current) setSyncing(false);
  }, [load, es]);
  return { latest, mapped, syncing, err, sync };
}
