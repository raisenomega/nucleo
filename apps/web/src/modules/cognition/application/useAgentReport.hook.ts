import { useState } from "react";
import { agentMeta } from "@cognition/domain/agent-meta";
import { buildReportDoc, type MesaBlock } from "@cognition/domain/agent-report-doc";
import type { AgentReportRepo, ReportJob, ReportItem, ReportAgentInput } from "@cognition/domain/agent-report.types";

// Una respuesta de agente/consolidación que empieza con "(error..." o "(sin..." es un fallo (429/529/timeout/
// red). Reintentar a nivel de orquestación —re-invocar el Edge— es lo que cubre el timeout y el error de red
// que el retry interno del Edge NO puede. Precisión: una mesa SOLO cae si falla los 3 intentos completos.
const ERR_REPLY = /^\((error|sin)/i;
const bad = (r: string) => !r || ERR_REPLY.test(r.trim());
async function retryText(fn: () => Promise<string>, tries = 3): Promise<string> {
  let r = await fn();
  for (let a = 1; a < tries && bad(r); a++) {
    await new Promise((res) => setTimeout(res, 1500 * a));
    r = await fn();
  }
  return r;
}
// Precisión 21/21: a count alto el Edge puede timeoutear (non-2xx) en los agentes pesados (web search +
// finanzas). Reintentar con la MISMA carga vuelve a caer; por eso cada reintento BAJA la carga (count 12→6→3)
// hasta que entre en el límite del Edge. Peor caso: la mesa reporta con menos frentes, nunca cae vacía.
async function runAgentPrecise(repo: AgentReportRepo, code: string, count: number, period?: string): Promise<string> {
  const plan = count > 5 ? [count, Math.ceil(count / 2), 3] : [count, 3];
  let md = "";
  for (let a = 0; a < plan.length; a++) {
    md = await repo.runAgent(code, plan[a], period);
    if (!bad(md)) return md;
    if (a < plan.length - 1) await new Promise((res) => setTimeout(res, 1200 * (a + 1)));
  }
  return md;
}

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
          const md = await runAgentPrecise(repo, it.agentCode, count, period);
          items[i] = { ...it, status: "done", resultMd: md };
          await repo.patch(id, items);
          setJob((p) => (p ? { ...p, items: [...items] } : p));
        }
      };
      await Promise.all([worker(), worker()]); // concurrencia 2
      setJob((p) => (p ? { ...p, status: "consolidating" } : p));
      await repo.patch(id, items, "consolidating");
      const consolidated = await consolidate(repo, title, id, items, periodLabel);
      await repo.patch(id, items, "done", consolidated);
      setJob((p) => (p ? { ...p, status: "done", consolidatedMd: consolidated } : p));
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
