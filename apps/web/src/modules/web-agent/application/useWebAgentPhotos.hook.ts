import { useCallback, useEffect, useState } from "react";
import type {
  IWebAgentPhotosRepository,
  PhotoItem,
} from "@web-agent/domain/web-agent-knowledge.types";

export function useWebAgentPhotos(repo: IWebAgentPhotosRepository, tenantId: string) {
  const [items, setItems] = useState<PhotoItem[]>([]);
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
    create: (file: File, instruction: string) => run(repo.create(tenantId, file, instruction)),
    update: (id: string, instruction: string) => run(repo.updateInstruction(id, instruction)),
    toggle: (id: string, active: boolean) => run(repo.setActive(id, active)),
    remove: (id: string, filePath: string | null) => run(repo.remove(id, filePath)),
  };
}
