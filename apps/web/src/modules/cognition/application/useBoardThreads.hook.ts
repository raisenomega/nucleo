import { useState } from "react";
import type { AgentChatRepo } from "@cognition/domain/agent-chat.types";
import { useAgentSessions } from "@cognition/application/useAgentSessions.hook";

const CODE = "mesa_colectiva";

// Hilos + carpetas de la Mesa Colectiva (misma UX que un agente). Todos los handlers van por RLS de
// tenant (renombrar/eliminar/mover/fijar/carpeta no gatean catálogo) → reusan el repo de chat tal cual.
export function useBoardThreads(repo: AgentChatRepo) {
  const { sessions, folders, refresh } = useAgentSessions(repo, CODE);
  const [session, setSession] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const del = (id: string) => void repo.deleteSession(id).then(() => { setSession((s) => (s === id ? null : s)); refresh(); });
  return {
    sessions, folders, session, nonce, resume: setSession,
    neu: () => { setSession(null); setNonce((n) => n + 1); },
    saved: (id: string) => { setSession(id); refresh(); },
    rename: (id: string, t: string) => void repo.renameSession(id, t).then(refresh),
    del, createFolder: (name: string) => void repo.createFolder(CODE, name).then(refresh),
    move: (id: string, f: string | null) => void repo.moveSession(id, f).then(refresh),
    pin: (id: string, p: boolean) => void repo.togglePin(id, p).then(refresh),
  };
}
