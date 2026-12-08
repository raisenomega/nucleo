import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

const EVT = "nv:pins";
let cache: string[] = [];

async function fetchPins(): Promise<string[]> {
  const { data, error } = await supabase.from("novedades_pins").select("pin_key");
  if (error || !data) return cache;
  return (data as { pin_key: string }[]).map((r) => r.pin_key);
}

// Pins del usuario en DB (tenant_id + RLS de solo-dueño: cruzan dispositivos, sobreviven limpiar el
// navegador). Optimista: la UI cambia al instante y la DB confirma detrás; si falla, se revierte al
// estado real. Un cache de módulo + evento propio sincronizan todas las instancias en la misma pestaña.
export function useNovedadesPins() {
  const [pins, setPins] = useState<string[]>(cache);
  useEffect(() => {
    let alive = true;
    const onEvt = () => setPins(cache);
    void (async () => { const p = await fetchPins(); if (alive) { cache = p; setPins(p); } })();
    window.addEventListener(EVT, onEvt);
    return () => { alive = false; window.removeEventListener(EVT, onEvt); };
  }, []);
  const toggle = useCallback(async (key: string) => {
    const on = cache.includes(key);
    cache = on ? cache.filter((k) => k !== key) : [...cache, key]; // optimista
    setPins(cache);
    window.dispatchEvent(new Event(EVT));
    const { error } = on
      ? await supabase.from("novedades_pins").delete().eq("pin_key", key)
      : await supabase.from("novedades_pins").insert({ pin_key: key });
    if (error) { cache = await fetchPins(); setPins(cache); window.dispatchEvent(new Event(EVT)); } // revertir
  }, []);
  return { pins, isPinned: (key: string) => pins.includes(key), toggle };
}
