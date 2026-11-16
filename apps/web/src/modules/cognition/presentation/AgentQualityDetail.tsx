import { X } from "lucide-react";
import { agentMeta } from "@cognition/domain/agent-meta";
import type { QRow, QScore } from "@cognition/application/useAgentQuality.hook";

const OUT: Record<string, string> = { landed: "✓ pleno", fell: "✗ caída", stub: "∅ stub", floored: "▣ piso" };
const KLASS: Record<string, string> = {
  ELITE: "text-green-600", SOLIDO: "text-emerald-600",
  FRAGIL_FIAB: "text-amber-600", FRAGIL_PISO: "text-amber-600", CRITICO: "text-red-600",
};

// Drill-down SOLO-DUEÑO de un agente: su comportamiento POR NEGOCIO (clase, puntaje del Juez, veredicto,
// por mejorar, oportunidad) + el HISTORIAL de corridas con su negocio de ORIGEN y fecha/hora completas.
export function AgentQualityDetail({ code, rows, scores, onClose }: { code: string; rows: QRow[]; scores: QScore[]; onClose: () => void }) {
  const meta = agentMeta(code);
  const mine = rows.filter((r) => r.agent_code === code);
  const nameOf = new Map(rows.map((r) => [r.tenant_id, r.tenant_name]));
  const hist = scores.filter((s) => s.agent_code === code);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 md:items-center md:p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-card p-5 md:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-foreground">{meta.label}</h2>
            <p className="text-xs text-muted-foreground">Mesa: {meta.mesa} · comportamiento por negocio (plataforma)</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-secondary"><X className="h-5 w-5" /></button>
        </div>
        <h3 className="mb-1 text-sm font-bold text-foreground">Por negocio</h3>
        <div className="mb-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-muted-foreground"><tr>
              <th className="pb-1 pr-2">Negocio</th><th className="pr-2">Clase</th><th className="pr-2">Juez</th>
              <th className="pr-2">Dato</th><th className="pr-2">Veredicto</th><th>Por mejorar / oportunidad</th></tr></thead>
            <tbody>
              {mine.map((r) => <tr key={r.tenant_id} className="border-t border-border align-top">
                <td className="py-1 pr-2 font-medium text-foreground">{r.tenant_name}</td>
                <td className={`pr-2 font-bold ${KLASS[r.klass] ?? ""}`}>{r.klass}</td>
                <td className="pr-2 text-foreground">{r.judge_total != null ? `${r.judge_total}/5` : "—"}</td>
                <td className="pr-2">{r.data_coverage === false ? "⚠️" : r.data_coverage ? "✓" : "—"}</td>
                <td className="max-w-xs pr-2 text-muted-foreground">{r.verdict ?? "—"}</td>
                <td className="text-muted-foreground">{r.gap ?? "—"}{r.recomendacion ? ` · ${r.recomendacion}` : ""}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
        <h3 className="mb-1 text-sm font-bold text-foreground">Historial de corridas (origen del dato)</h3>
        <table className="w-full text-left text-xs">
          <tbody>
            {hist.map((s, i) => <tr key={i} className="border-t border-border">
              <td className="py-1 pr-2 font-medium text-foreground">{nameOf.get(s.tenant_id) ?? "—"}</td>
              <td className="pr-2 text-muted-foreground">{new Date(s.run_at).toLocaleString()}</td>
              <td className="pr-2">{s.report_kind}</td>
              <td className="pr-2">{OUT[s.outcome] ?? s.outcome}</td>
              <td className="pr-2 text-muted-foreground">{s.mean_len} ch</td>
              <td>{s.judge_total != null ? `${s.judge_total}/5` : ""}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
