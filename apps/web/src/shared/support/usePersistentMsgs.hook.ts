import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

// Persiste una lista de mensajes en localStorage (por clave). Fase 1 de la persistencia de chat:
// sobrevive cerrar/reabrir el panel y recargar (por navegador). Fase 2 futura: DB con tenant_id + RLS.
export function usePersistentMsgs<T>(key: string, initial: T[]): [T[], Dispatch<SetStateAction<T[]>>] {
  const [msgs, setMsgs] = useState<T[]>(() => {
    try {
      const raw = localStorage.getItem(key);
      const saved = raw ? (JSON.parse(raw) as T[]) : null;
      if (Array.isArray(saved) && saved.length) return saved;
    } catch { /* storage no disponible / corrupto */ }
    return initial;
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(msgs)); } catch { /* cuota / modo privado */ }
  }, [key, msgs]);
  return [msgs, setMsgs];
}
