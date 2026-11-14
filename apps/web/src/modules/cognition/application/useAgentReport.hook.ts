import { useState } from "react";
import type { AgentReportRepo, ReportJob, ReportItem, ReportAgentInput } from "@cognition/domain/agent-report.types";

// Orquesta el informe desde el navegador: 1 llamada al Edge por agente (concurrencia 2, nunca el
// fan-out que crashea), progreso + contador de tiempo en vivo, y consolidación McKinsey al final.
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
          const md = await repo.runAgent(items[i].agentCode, count);
          items[i] = { ...items[i], status: "done", resultMd: md };
          await repo.patch(id, items);
          setJob((p) => (p ? { ...p, items: [...items] } : p));
        }
      };
      await Promise.all([worker(), worker()]); // concurrencia 2
      setJob((p) => (p ? { ...p, status: "consolidating" } : p));
      await repo.patch(id, items, "consolidating");
      const material = items.map((i) => `## ${i.agentCode} (${i.mesa})\n${i.resultMd ?? ""}`).join("\n\n");
      const consolidated = await repo.consolidate(title, material);
      await repo.patch(id, items, "done", consolidated);
      setJob((p) => (p ? { ...p, status: "done", consolidatedMd: consolidated } : p));
    } finally { clearInterval(timer); setRunning(false); }
  }
  return { job, running, elapsed, launch };
}
