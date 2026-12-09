import { useCallback, useEffect, useState } from "react";
import type { DocItem, IWebAgentDocsRepository } from "@web-agent/domain/web-agent-knowledge.types";

export function useWebAgentDocs(repo: IWebAgentDocsRepository, tenantId: string) {
  const [items, setItems] = useState<DocItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    repo.list().then(setItems).catch(() => setItems([]));
  }, [repo]);
  useEffect(() => load(), [load]);
  const run = async (op: Promise<void>): Promise<boolean> => {
    setError(null);
    setBusy(true);
    try {
      await op;
      load();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return {
    items,
    error,
    busy,
    create: (file: File) => run(repo.create(tenantId, file)),
    toggle: (id: string, active: boolean) => run(repo.setActive(id, active)),
    remove: (id: string, filePath: string | null) => run(repo.remove(id, filePath)),
  };
}
