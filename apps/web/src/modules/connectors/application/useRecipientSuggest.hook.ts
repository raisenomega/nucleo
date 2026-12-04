import { useCallback, useRef, useState } from "react";
import type { ILeadsLiteRepository, LeadLite } from "@agenda/domain/leads-lite.types";

// Autocompletado de destinatarios: sugiere contactos (leads/clientes) del tenant por nombre desde 1 letra.
// Repo INYECTADO (la capa de presentación provee la infra); aislamiento por RLS; debounce para no golpear la BD por tecla.
export function useRecipientSuggest(repo: ILeadsLiteRepository) {
  const [results, setResults] = useState<LeadLite[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const suggest = useCallback((term: string) => {
    if (timer.current) clearTimeout(timer.current);
    const q = term.trim();
    if (q.length < 1) { setResults([]); return; }
    timer.current = setTimeout(() => {
      void repo.search(q).then((r) => setResults(r.filter((l) => l.email)));
    }, 180);
  }, [repo]);
  const clear = useCallback(() => { if (timer.current) clearTimeout(timer.current); setResults([]); }, []);
  return { results, suggest, clear };
}
