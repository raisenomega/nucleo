import { useCallback, useEffect, useState } from "react";

const KEY = "nv:pins";
const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]; } catch { return []; } };

// Novedades fijadas por el usuario (sus gustos/intereses). Fase 1: localStorage; DB con tenant_id+RLS luego.
// Sincroniza entre pestañas/instancias con el evento "storage" y uno propio ("nv:pins") en la misma pestaña.
export function useNovedadesPins() {
  const [pins, setPins] = useState<string[]>([]);
  useEffect(() => {
    setPins(read());
    const sync = () => setPins(read());
    window.addEventListener("storage", sync);
    window.addEventListener(KEY, sync);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener(KEY, sync); };
  }, []);
  const toggle = useCallback((key: string) => {
    const next = read().includes(key) ? read().filter((k) => k !== key) : [...read(), key];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(KEY));
  }, []);
  return { pins, isPinned: (key: string) => pins.includes(key), toggle };
}
