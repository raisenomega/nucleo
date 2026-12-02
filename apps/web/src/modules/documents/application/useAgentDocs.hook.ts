import { useEffect, useState } from "react";
import type { IAgentDocRepository, AgentDoc } from "@documents/domain/agent-doc.types";

// Carga los documentos de agente del tenant (RLS). Recibe el PUERTO (repo) por inyección — la presentación
// pasa el concreto (supabaseAgentDocRepository), para no acoplar application a infrastructure (guardrail §3).
export function useAgentDocs(repo: IAgentDocRepository) {
  const [list, setList] = useState<AgentDoc[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true; setLoading(true);
    void repo.list()
      .then((l) => { if (on) { setList(l); setLoading(false); } })
      .catch(() => { if (on) setLoading(false); });
    return () => { on = false; };
  }, [repo]);
  return { list, loading };
}
