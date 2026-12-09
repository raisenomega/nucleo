import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

const EVT = "market:watchlist";
let cache: string[] = [];

async function fetchList(): Promise<string[]> {
  const { data, error } = await supabase.from("market_watchlist").select("symbol").order("created_at", { ascending: true });
  if (error || !data) return cache;
  return (data as { symbol: string }[]).map((r) => r.symbol);
}

// Watchlist (mi portafolio) del usuario en DB (tenant_id + RLS solo-dueño; cruza dispositivos). Optimista con
// reversión; cache de módulo + evento propio sincronizan instancias (mismo patrón que los pins de Novedades).
export function useWatchlist() {
  const [items, setItems] = useState<string[]>(cache);
  useEffect(() => {
    let alive = true;
    const onEvt = () => setItems(cache);
    void (async () => { const l = await fetchList(); if (alive) { cache = l; setItems(l); } })();
    window.addEventListener(EVT, onEvt);
    return () => { alive = false; window.removeEventListener(EVT, onEvt); };
  }, []);
  const add = useCallback(async (symbol: string) => {
    const s = symbol.trim().toUpperCase(); if (!s || cache.includes(s)) return;
    cache = [...cache, s]; setItems(cache); window.dispatchEvent(new Event(EVT));
    const { error } = await supabase.from("market_watchlist").insert({ symbol: s });
    if (error) { cache = await fetchList(); setItems(cache); window.dispatchEvent(new Event(EVT)); }
  }, []);
  const remove = useCallback(async (symbol: string) => {
    cache = cache.filter((x) => x !== symbol); setItems(cache); window.dispatchEvent(new Event(EVT));
    const { error } = await supabase.from("market_watchlist").delete().eq("symbol", symbol);
    if (error) { cache = await fetchList(); setItems(cache); window.dispatchEvent(new Event(EVT)); }
  }, []);
  return { items, add, remove, has: (s: string) => items.includes(s.trim().toUpperCase()) };
}
