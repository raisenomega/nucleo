import { useCallback, useEffect, useState } from "react";
import type { AgentBacklogRepo, BacklogItem, BacklogInput, BacklogStatus } from "@cognition/domain/agent-backlog.types";

// Estado del backlog de agentes para la vista del dueño: lista + alta manual + cambio de estado.
export function useAgentBacklog(repo: AgentBacklogRepo) {
  const [list, setList] = useState<BacklogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(() => {
    setLoading(true);
    void repo.list().then((x) => { setList(x); setLoading(false); }).catch(() => setLoading(false));
  }, [repo]);
  useEffect(() => { reload(); }, [reload]);
  const add = async (i: BacklogInput) => { await repo.add(i); reload(); };
  const setStatus = async (id: string, s: BacklogStatus) => { await repo.setStatus(id, s); reload(); };
  return { list, loading, add, setStatus };
}
