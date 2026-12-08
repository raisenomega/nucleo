import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type Peticion = { id: string; texto: string; answered: boolean };
const EVT = "biblia:peticiones";
let cache: Peticion[] = [];

async function fetchAll(): Promise<Peticion[]> {
  const { data, error } = await supabase.from("biblia_peticiones").select("id, texto, answered").order("created_at", { ascending: false });
  if (error || !data) return cache;
  return data as Peticion[];
}
function push(list: Peticion[]) { cache = list; window.dispatchEvent(new Event(EVT)); }

// Peticiones de oración del usuario en DB (tenant_id + RLS solo-dueño; cruzan dispositivos). Escribir/marcar/
// borrar re-consulta y re-sincroniza todas las instancias (cache de módulo + evento propio). Fail-safe.
export function useBibliaPeticiones() {
  const [items, setItems] = useState<Peticion[]>(cache);
  useEffect(() => {
    let alive = true;
    const onEvt = () => setItems(cache);
    void (async () => { const l = await fetchAll(); if (alive) { cache = l; setItems(l); } })();
    window.addEventListener(EVT, onEvt);
    return () => { alive = false; window.removeEventListener(EVT, onEvt); };
  }, []);
  const add = useCallback(async (texto: string) => {
    const tx = texto.trim(); if (!tx) return;
    await supabase.from("biblia_peticiones").insert({ texto: tx }); push(await fetchAll());
  }, []);
  const remove = useCallback(async (id: string) => {
    await supabase.from("biblia_peticiones").delete().eq("id", id); push(await fetchAll());
  }, []);
  const setAnswered = useCallback(async (id: string, answered: boolean) => {
    await supabase.from("biblia_peticiones").update({ answered }).eq("id", id); push(await fetchAll());
  }, []);
  return { items, add, remove, setAnswered };
}
