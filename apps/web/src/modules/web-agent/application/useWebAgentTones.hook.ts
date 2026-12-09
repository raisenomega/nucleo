import { useCallback, useEffect, useState } from "react";
import type { IWebAgentTonesRepository, ToneInput, ToneItem } from "@web-agent/domain/web-agent-tone.types";

export function useWebAgentTones(repo: IWebAgentTonesRepository) {
  const [items, setItems] = useState<ToneItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    repo.list().then(setItems).catch(() => setItems([]));
  }, [repo]);
  useEffect(() => load(), [load]);
  const run = async (op: Promise<void>): Promise<boolean> => {
    setError(null);
    try {
      await op;
      load();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  };
  return {
    items,
    error,
    reload: load,
    create: (input: ToneInput) => run(repo.create(input)),
    update: (id: string, input: ToneInput) => run(repo.update(id, input)),
    toggle: (id: string, active: boolean) => run(repo.setActive(id, active)),
    remove: (id: string) => run(repo.remove(id)),
  };
}
