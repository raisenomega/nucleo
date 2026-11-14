import { useState } from "react";
import { agentMeta } from "@cognition/domain/agent-meta";
import type { AgentReportRepo, ReportJob, ReportItem, ReportAgentInput } from "@cognition/domain/agent-report.types";

// Orquesta el informe desde el navegador: 1 llamada al Edge por agente (concurrencia 2), luego
// consolidación en 2 NIVELES (síntesis por mesa → cierre CEO grado Pentágono/CIA) para no saturar el
// contexto, y ensambla el documento (mesas + cierre + anexo con el crudo verbatim de cada agente, D6).
export function useAgentReport(repo: AgentReportRepo) {
  const [job, setJob] = useState<ReportJob | null>(null);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  async function launch(title: string, mesas: string[], agents: ReportAgentInput[], count = 3) {
    if (running || agents.length === 0) return;
    setRunning(true); setElapsed(0);
    const t0 = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - t0) / 1000)), 1000);
    try {
      const items: ReportItem[] = agents.map((a) => ({ agentCode: a.agent_code, mesa: a.mesa, status: "pending", resultMd: null }));
      const id = await repo.start(title, mesas, agents);
      setJob({ id, title, status: "running", items: [...items], consolidatedMd: null });
      let idx = 0;
      const worker = async () => {
        while (idx < items.length) {
          const i = idx++;
          const it = items[i];
          if (!it) continue;
          const md = await repo.runAgent(it.agentCode, count);
          items[i] = { ...it, status: "done", resultMd: md };
          await repo.patch(id, items);
          setJob((p) => (p ? { ...p, items: [...items] } : p));
        }
      };
      await Promise.all([worker(), worker()]); // concurrencia 2
      setJob((p) => (p ? { ...p, status: "consolidating" } : p));
      await repo.patch(id, items, "consolidating");
      const consolidated = await consolidate(repo, title, items);
      await repo.patch(id, items, "done", consolidated);
      setJob((p) => (p ? { ...p, status: "done", consolidatedMd: consolidated } : p));
    } finally { clearInterval(timer); setRunning(false); }
  }
  return { job, running, elapsed, launch };
}

// Consolidación en 2 niveles: síntesis por mesa (input acotado = no satura contexto) → cierre CEO; luego
// ensambla el documento con un ANEXO que muestra el crudo verbatim de cada agente (D6 "ver ambos").
async function consolidate(repo: AgentReportRepo, title: string, items: ReportItem[]): Promise<string> {
  const mesas = [...new Set(items.map((i) => i.mesa))];
  const synth: { mesa: string; md: string }[] = [];
  for (const mesa of mesas) {
    const crudo = items.filter((i) => i.mesa === mesa).map((i) => `### ${agentMeta(i.agentCode).label}\n${i.resultMd ?? ""}`).join("\n\n");
    synth.push({ mesa, md: await repo.consolidateMesa(title, mesa, crudo) });
  }
  const close = await repo.close(title, synth.map((s) => `## ${s.mesa}\n${s.md}`).join("\n\n"));
  const body = synth.map((s) => `## ${s.mesa}\n\n${s.md}`).join("\n\n");
  const annex = items.map((i) => `### ${agentMeta(i.agentCode).label} — ${i.mesa}\n\n${i.resultMd ?? "(sin respuesta)"}`).join("\n\n");
  return `${body}\n\n---\n\n# Diagnóstico de guerra\n\n${close}\n\n---\n\n# Anexo — Material crudo por agente\n\n${annex}`;
}
