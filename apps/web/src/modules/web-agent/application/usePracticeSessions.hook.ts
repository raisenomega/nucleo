import { useCallback, useEffect, useState } from "react";
import type { IWebAgentPracticeRepository, PracticeSession, PracticeSessionInput } from "@web-agent/domain/web-agent-practice.types";

// Filas de sesiones de práctica guardadas (T.3): listar, guardar el hilo, renombrar, eliminar.
export function usePracticeSessions(repo: IWebAgentPracticeRepository) {
  const [items, setItems] = useState<PracticeSession[]>([]);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    repo.list().then(setItems).catch(() => setItems([]));
  }, [repo]);
  useEffect(() => load(), [load]);
  const run = async (op: Promise<void>): Promise<boolean> => {
    setError(null);
    try { await op; load(); return true; } catch (e) { setError((e as Error).message); return false; }
  };
  return {
    items,
    error,
    reload: load,
    save: (input: PracticeSessionInput) => run(repo.save(input)),
    rename: (id: string, title: string) => run(repo.updateTitle(id, title)),
    remove: (id: string) => run(repo.remove(id)),
  };
}
