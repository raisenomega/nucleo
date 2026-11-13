import { useCallback, useEffect, useState } from "react";
import type { AgentChatRepo, AgentSession } from "@cognition/domain/agent-chat.types";

// Lista los hilos (sesiones) del agente + un refresh para tras crear uno nuevo.
export function useAgentSessions(repo: AgentChatRepo, agentCode: string) {
  const [sessions, setSessions] = useState<AgentSession[]>([]);
  const refresh = useCallback(() => {
    if (agentCode === "") { setSessions([]); return; }
    void repo.listSessions(agentCode).then(setSessions);
  }, [repo, agentCode]);
  useEffect(() => { refresh(); }, [refresh]);
  return { sessions, refresh };
}
