import { useCallback, useEffect, useState } from "react";
import type {
  IWebAgentKnowledgeRepository,
  InstructionInput,
  KnowledgeItem,
  KnowledgeKind,
} from "@web-agent/domain/web-agent-knowledge.types";

export function useWebAgentKnowledge(
  repo: IWebAgentKnowledgeRepository,
  kind: KnowledgeKind,
) {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    repo.list(kind).then(setItems).catch(() => setItems([]));
  }, [repo, kind]);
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
    create: (input: InstructionInput) => run(repo.create(kind, input)),
    update: (id: string, input: InstructionInput) => run(repo.update(id, input)),
    toggle: (id: string, active: boolean) => run(repo.setActive(id, active)),
    remove: (id: string) => run(repo.remove(id)),
  };
}
