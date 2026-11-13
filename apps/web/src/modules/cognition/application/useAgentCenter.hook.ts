import { useEffect, useState } from "react";
import type { AgentCatalogRepo } from "@cognition/domain/agent-catalog.port";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";

// Carga el catálogo (21) + los codes con entitlement activo del tenant. Read-only (sin IA).
export function useAgentCenter(repo: AgentCatalogRepo) {
  const [agents, setAgents] = useState<CatalogAgent[]>([]);
  const [active, setActive] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    void Promise.all([repo.list(), repo.activeCodes()]).then(([a, codes]) => {
      if (!on) return;
      setAgents(a);
      setActive(new Set(codes));
      setLoading(false);
    });
    return () => { on = false; };
  }, [repo]);
  return { agents, active, loading };
}
