import { useEffect, useState } from "react";
import type { AgentAgendaRepo, AgendaNote } from "@cognition/domain/agent-agenda.types";

// Carga los recordatorios que los agentes dejaron en la agenda (próximos 60 días).
export function useAgentAgendaNotes(repo: AgentAgendaRepo) {
  const [notes, setNotes] = useState<AgendaNote[]>([]);
  useEffect(() => {
    let on = true;
    void repo.list().then((n) => { if (on) setNotes(n); });
    return () => { on = false; };
  }, [repo]);
  return notes;
}
