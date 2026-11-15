import { useMemo, useState } from "react";
import { Play } from "lucide-react";
import { useAgentReport } from "@cognition/application/useAgentReport.hook";
import { supabaseAgentReportRepository } from "@cognition/infrastructure/supabase-agent-report.repository";
import { AGENT_META, agentMeta } from "@cognition/domain/agent-meta";
import { AgentMarkdown } from "@cognition/presentation/AgentMarkdown";

const MESAS = [...new Set(Object.values(AGENT_META).map((m) => m.mesa))];
// Orquestadores sin datos propios: su aporte al informe es el CIERRE (cruza todas las mesas),
// NO corren como mesa de datos (si no, intentan ask_agent en modo reporte y fallan). Ver #172b.
const ORCHESTRATORS = new Set(["coo_virtual"]);
const agentsOfMesas = (sel: string[]) => Object.entries(AGENT_META)
  .filter(([code, m]) => sel.includes(m.mesa) && !ORCHESTRATORS.has(code)).map(([code, m]) => ({ agent_code: code, mesa: m.mesa }));

// Informe de Junta: elegís mesas → cada agente aporta 3 análisis (1 llamada/agente) → consolidación McKinsey.
export function AgentReportPage() {
  const r = useAgentReport(supabaseAgentReportRepository);
  const [sel, setSel] = useState<string[]>([]);
  const agents = useMemo(() => agentsOfMesas(sel), [sel]);
  const toggle = (m: string) => setSel((s) => (s.includes(m) ? s.filter((x) => x !== m) : [...s, m]));
  const launch = () => void r.launch(`Informe de Junta — ${sel.join(", ")}`, sel, agents);
  const j = r.job;
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">Informe de Junta</h1>
        <p className="text-xs text-muted-foreground">Convocá mesas completas; cada agente aporta sus 3 análisis con datos reales y se consolida a nivel McKinsey. Solo vos lo ves.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {MESAS.map((m) => <button key={m} type="button" onClick={() => toggle(m)} disabled={r.running}
          className={`rounded-lg px-3 py-1.5 text-sm font-bold ${sel.includes(m) ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"} disabled:opacity-50`}>{m}</button>)}
        <button type="button" onClick={launch} disabled={r.running || agents.length === 0}
          className="ml-auto flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
          <Play className="h-4 w-4" /> {r.running ? "Generando…" : `Generar (${agents.length})`}</button>
      </div>
      {j && <>
        <div className="flex flex-wrap gap-2">
          {j.items.map((i) => <span key={i.agentCode} className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${i.status === "done" ? "bg-green-500/15 text-green-600" : "bg-amber-500/15 text-amber-600"}`}>{agentMeta(i.agentCode).label} {i.status === "done" ? "✓" : "…"}</span>)}
        </div>
        {j.consolidatedMd
          ? <div className="rounded-xl border border-border bg-card p-4"><AgentMarkdown text={j.consolidatedMd} /></div>
          : <p className="text-sm text-muted-foreground">{j.status === "consolidating" ? "Consolidando informe McKinsey…" : "Consultando agentes (1 por vez, sin saturar)…"}</p>}
      </>}
    </div>
  );
}
