import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type Fav = { ref: string; snippet: string };
const EVT = "biblia:favs";
let cache: Fav[] = [];

async function fetchFavs(): Promise<Fav[]> {
  const { data, error } = await supabase.from("biblia_favoritos").select("ref, snippet").order("created_at", { ascending: false });
  if (error || !data) return cache;
  return (data as Fav[]).map((r) => ({ ref: r.ref, snippet: r.snippet ?? "" }));
}

// Versículos favoritos del usuario en DB (tenant_id + RLS solo-dueño; cruzan dispositivos). Optimista con
// reversión; cache de módulo + evento propio sincronizan instancias (mismo patrón que los pins de Novedades).
export function useBibliaFavoritos() {
  const [favs, setFavs] = useState<Fav[]>(cache);
  useEffect(() => {
    let alive = true;
    const onEvt = () => setFavs(cache);
    void (async () => { const f = await fetchFavs(); if (alive) { cache = f; setFavs(f); } })();
    window.addEventListener(EVT, onEvt);
    return () => { alive = false; window.removeEventListener(EVT, onEvt); };
  }, []);
  const toggle = useCallback(async (ref: string, snippet: string) => {
    const on = cache.some((f) => f.ref === ref);
    cache = on ? cache.filter((f) => f.ref !== ref) : [{ ref, snippet }, ...cache]; // optimista
    setFavs(cache);
    window.dispatchEvent(new Event(EVT));
    const { error } = on
      ? await supabase.from("biblia_favoritos").delete().eq("ref", ref)
      : await supabase.from("biblia_favoritos").insert({ ref, snippet });
    if (error) { cache = await fetchFavs(); setFavs(cache); window.dispatchEvent(new Event(EVT)); } // revertir
  }, []);
  return { favs, isFav: (ref: string) => favs.some((f) => f.ref === ref), toggle };
}
