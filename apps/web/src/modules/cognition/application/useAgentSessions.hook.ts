import { useCallback, useEffect, useState } from "react";
import type { AgentChatRepo, AgentSession, AgentFolder } from "@cognition/domain/agent-chat.types";

// Hilos + carpetas del agente (RLS por tenant) + refresh tras crear/mover/eliminar.
export function useAgentSessions(repo: AgentChatRepo, agentCode: string) {
  const [sessions, setSessions] = useState<AgentSession[]>([]);
  const [folders, setFolders] = useState<AgentFolder[]>([]);
  const [loadedCode, setLoadedCode] = useState(""); // para qué agente son los datos ya cargados
  const refresh = useCallback(() => {
    if (agentCode === "") { setSessions([]); setFolders([]); setLoadedCode(""); return; }
    void repo.listSessions(agentCode).then((s) => { setSessions(s); setLoadedCode(agentCode); });
    void repo.listFolders(agentCode).then(setFolders);
  }, [repo, agentCode]);
  useEffect(() => { refresh(); }, [refresh]);
  return { sessions, folders, loadedCode, refresh };
}
