import { useState } from "react";
import { agentMeta } from "@cognition/domain/agent-meta";
import { buildReportDoc, type MesaBlock } from "@cognition/domain/agent-report-doc";
import { effectiveCount } from "@cognition/domain/agent-report-preset";
import { retryText } from "@cognition/application/report-retry";
import type { AgentReportRepo, ReportJob, ReportItem, ReportAgentInput } from "@cognition/domain/agent-report.types";

// Orquesta el informe desde el navegador: 1 llamada al Edge por agente (concurrencia 2), luego
// consolidación en 2 NIVELES (síntesis por mesa → cierre CEO grado Pentágono/CIA) para no saturar el
// contexto, y ensambla el documento (mesas + cierre + anexo con el crudo verbatim de cada agente, D6).
export function useAgentReport(repo: AgentReportRepo) {
  const [job, setJob] = useState<ReportJob | null>(null);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  async function launch(title: string, mesas: string[], agents: ReportAgentInput[], count = 3, period?: string, periodLabel?: string) {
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
          let md = await retryText(() => repo.runAgent(it.agentCode, effectiveCount(it.agentCode, count), period));
          if (/^\((error|sin)/i.test(md.trim()) || md.trim().length < 300) md = await repo.floor(it.agentCode, period); // piso determinista: nunca una mesa en blanco
          items[i] = { ...it, status: "done", resultMd: md };
          await repo.patch(id, items);
          setJob((p) => (p ? { ...p, items: [...items] } : p));
        }
      };
      await worker(); // concurrencia 1 (serial): sin ráfagas de carga → cada agente responde más rápido y entra en el techo del Edge, SIN bajar profundidad. Tarda más, pero el owner prioriza calidad > tiempo.
      setJob((p) => (p ? { ...p, status: "consolidating" } : p));
      await repo.patch(id, items, "consolidating");
      const consolidated = await consolidate(repo, title, id, items, periodLabel);
      await repo.patch(id, items, "done", consolidated);
      setJob((p) => (p ? { ...p, status: "done", consolidatedMd: consolidated } : p));
      void repo.recordQuality(id); // P2: persiste el scorecard determinista (fire-and-forget; no bloquea el cierre)
    } finally { clearInterval(timer); setRunning(false); }
  }
  return { job, running, elapsed, launch };
}

// Consolidación en 2 niveles: síntesis por mesa (input acotado = no satura contexto); luego, en paralelo,
// resumen ejecutivo (brief) + cierre CEO + razón social; y ensambla el documento corporativo final.
async function consolidate(repo: AgentReportRepo, title: string, id: string, items: ReportItem[], periodLabel?: string): Promise<string> {
  const names = [...new Set(items.map((i) => i.mesa))];
  const mesas: MesaBlock[] = [];
  for (const mesa of names) {
    const mine = items.filter((i) => i.mesa === mesa);
    const crudo = mine.map((i) => `### ${agentMeta(i.agentCode).label}\n${i.resultMd ?? ""}`).join("\n\n");
    mesas.push({ mesa, synthesis: await retryText(() => repo.consolidateMesa(title, mesa, crudo)), items: mine });
  }
  const material = mesas.map((m) => `## ${m.mesa}\n${m.synthesis}`).join("\n\n");
  const [brief, close, business, intelRaw, country] = await Promise.all([
    retryText(() => repo.brief(title, material)), retryText(() => repo.close(title, material)),
    repo.businessName(), repo.intel(material), repo.jurisdiction(),
  ]);
  const intel = /^\((error|sin)/.test(intelRaw.trim()) ? "" : intelRaw;
  return buildReportDoc({ business, id, today: new Date().toISOString().slice(0, 10), mesas, brief, close, intel, periodLabel, country });
}
