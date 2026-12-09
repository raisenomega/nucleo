import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

const EVT = "biblia:resaltados";
let cache: Record<string, string> = {};

async function fetchAll(): Promise<Record<string, string>> {
  const { data, error } = await supabase.from("biblia_resaltados").select("ref,color");
  if (error || !data) return cache;
  const m: Record<string, string> = {};
  for (const r of data as { ref: string; color: string }[]) m[r.ref] = r.color;
  return m;
}

// Resaltados del usuario (ref→color) en DB (tenant_id + RLS solo-dueño; cruza dispositivos). Optimista con
// reversión; cache de módulo + evento propio sincronizan instancias (patrón pins/favoritos).
export function useBibliaResaltados() {
  const [map, setMap] = useState<Record<string, string>>(cache);
  useEffect(() => {
    let alive = true;
    const onEvt = () => setMap({ ...cache });
    void (async () => { const m = await fetchAll(); if (alive) { cache = m; setMap(m); } })();
    window.addEventListener(EVT, onEvt);
    return () => { alive = false; window.removeEventListener(EVT, onEvt); };
  }, []);
  const sync = () => { setMap({ ...cache }); window.dispatchEvent(new Event(EVT)); };
  const set = useCallback(async (ref: string, color: string, snippet: string) => {
    cache = { ...cache, [ref]: color }; sync();
    const { error } = await supabase.from("biblia_resaltados").upsert({ ref, color, snippet }, { onConflict: "tenant_id,user_id,ref" });
    if (error) { cache = await fetchAll(); sync(); }
  }, []);
  const clear = useCallback(async (ref: string) => {
    const prev = cache; const next = { ...cache }; delete next[ref]; cache = next; sync();
    const { error } = await supabase.from("biblia_resaltados").delete().eq("ref", ref);
    if (error) { cache = prev; sync(); }
  }, []);
  return { colorOf: (ref: string) => map[ref], set, clear };
}
