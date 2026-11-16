import { useState } from "react";
import { Scale, Info } from "lucide-react";
import { useAgentQuality } from "@cognition/application/useAgentQuality.hook";
import { supabaseAgentReportRepository } from "@cognition/infrastructure/supabase-agent-report.repository";
import { agentMeta } from "@cognition/domain/agent-meta";
import { AgentQualityDetail } from "@cognition/presentation/AgentQualityDetail";
import { AgentQualityLegend } from "@cognition/presentation/AgentQualityLegend";

const KLASS: Record<string, string> = {
  ELITE: "text-green-600", SOLIDO: "text-emerald-600",
  FRAGIL_FIAB: "text-amber-600", FRAGIL_PISO: "text-amber-600", CRITICO: "text-red-600",
};

// Página SOLO-DUEÑO (debajo de Backlog): scorecard determinista + veredicto del COO-Juez. Clic = drill-down.
export function AgentQualityPage() {
  const q = useAgentQuality(supabaseAgentReportRepository);
  const [sel, setSel] = useState<string | null>(null);
  const [legend, setLegend] = useState(false);
  const sorted = [...q.rows].sort((a, b) => a.agent_code.localeCompare(b.agent_code) || a.tenant_name.localeCompare(b.tenant_name));
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">Rendimiento de Agentes</h1>
          <p className="text-xs text-muted-foreground">Performance de cada agente POR NEGOCIO (todos los tenants de la plataforma) + veredicto del COO-Juez. Clic en un agente para su comportamiento por negocio e historial. Solo vos lo ves.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setLegend(true)}
            className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1.5 text-xs font-bold text-foreground hover:bg-secondary">
            <Info className="h-3.5 w-3.5" /> Formato</button>
          <button type="button" onClick={() => void q.judgeLatest()} disabled={q.busy}
            className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
            <Scale className="h-4 w-4" /> {q.busy ? (q.progress || "Evaluando…") : "Evaluar última corrida (Juez)"}</button>
        </div>
      </div>
      {q.rows.length === 0 ? <p className="text-sm text-muted-foreground">Sin corridas medidas. Corré un Informe primero.</p> : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-muted-foreground"><tr>
              <th className="p-3">Agente</th><th className="p-3">Negocio</th><th className="p-3">Tipo</th><th className="p-3">Clase</th>
              <th className="p-3">Corridas</th><th className="p-3">Dato</th><th className="p-3">Juez</th></tr></thead>
            <tbody>
              {sorted.map((r) => <tr key={`${r.tenant_id}:${r.agent_code}:${r.report_kind}`} onClick={() => setSel(r.agent_code)}
                className="cursor-pointer border-t border-border hover:bg-secondary">
                <td className="p-3 font-medium text-foreground">{agentMeta(r.agent_code).label}
                  <span className="ml-1 text-xs text-muted-foreground">· {agentMeta(r.agent_code).mesa}</span></td>
                <td className="p-3 text-xs text-foreground">{r.tenant_name}</td>
                <td className="p-3 text-xs text-muted-foreground">{r.report_kind}</td>
                <td className={`p-3 font-bold ${KLASS[r.klass] ?? ""}`}>{r.klass}</td>
                <td className="p-3 text-xs text-muted-foreground">{r.landed}✓ {r.fell}✗ {r.floored}▣ {r.stub}∅</td>
                <td className="p-3">{r.data_coverage === false ? "⚠️" : r.data_coverage ? "✓" : "—"}</td>
                <td className="p-3 font-bold text-foreground">{r.judge_total != null ? `${r.judge_total}/5` : "—"}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      )}
      {sel && <AgentQualityDetail code={sel} rows={q.rows} scores={q.scores} onClose={() => setSel(null)} />}
      {legend && <AgentQualityLegend onClose={() => setLegend(false)} />}
    </div>
  );
}
