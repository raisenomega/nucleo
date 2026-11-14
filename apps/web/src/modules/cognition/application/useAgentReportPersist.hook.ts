import { useEffect, useRef, useState } from "react";
import type { AgentReportRepo, ReportJob } from "@cognition/domain/agent-report.types";

// Al TERMINAR el informe, lo persiste como mensaje del hilo del COO (agent_messages) para que quede en el
// historial como cualquier respuesta, y oculta la vista en vivo. Sesión nueva → onSession (remonta y lo
// muestra); sesión existente → reload del hilo. Persiste SOLO al final (nunca durante: cambiar de sesión a
// mitad remontaría el chat y perdería el progreso). Si la persistencia falla, deja la vista en vivo.
// Repo INYECTADO (regla DDD: application no importa infrastructure; lo pasa la capa presentation).
export function useAgentReportPersist(repo: AgentReportRepo, job: ReportJob | null, sessionId: string | null,
  onSession: (id: string) => void, reload: (sid: string) => Promise<void>): boolean {
  const [dismissed, setDismissed] = useState(false);
  const doneFor = useRef<string | null>(null);
  useEffect(() => {
    if (!job) return;
    if (job.status !== "done" || !job.consolidatedMd) { setDismissed(false); return; }
    if (doneFor.current === job.id) return;
    doneFor.current = job.id;
    const md = job.consolidatedMd;
    void (async () => {
      try {
        const sid = await repo.startTurn(sessionId, job.title);
        if (!sid) return;
        await repo.recordReport(sid, md);
        if (sessionId === null) onSession(sid);
        else { await reload(sid); setDismissed(true); }
      } catch { /* deja la vista en vivo si falla la persistencia */ }
    })();
  }, [repo, job, sessionId, onSession, reload]);
  return dismissed;
}
