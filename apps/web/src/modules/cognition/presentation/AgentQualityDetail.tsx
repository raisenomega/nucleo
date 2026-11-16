import { X } from "lucide-react";
import { agentMeta } from "@cognition/domain/agent-meta";
import type { QRow, QScore } from "@cognition/application/useAgentQuality.hook";

const OUT: Record<string, string> = { landed: "✓ pleno", fell: "✗ caída", stub: "∅ stub", floored: "▣ piso" };

// Drill-down SOLO-DUEÑO de un agente: persona, puntaje por eje del Juez, aciertos / por mejorar / oportunidades,
// y el HISTORIAL de corridas (fecha y hora completas). Qué está pasando, literal, con ese agente.
export function AgentQualityDetail({ code, rows, scores, onClose }: { code: string; rows: QRow[]; scores: QScore[]; onClose: () => void }) {
  const meta = agentMeta(code);
  const row = rows.find((r) => r.agent_code === code);
  const hist = scores.filter((s) => s.agent_code === code);
  const judge = hist.find((s) => s.judge_json)?.judge_json ?? null;
  const ejes = (judge?.scores ?? {}) as Record<string, number>;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 md:items-center md:p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-card p-5 md:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-foreground">{meta.label}</h2>
            <p className="text-xs text-muted-foreground">Mesa: {meta.mesa} · Clase: <b>{row?.klass ?? "—"}</b> · Cobertura: {row?.data_coverage === false ? "⚠️ sin dato (operador)" : row?.data_coverage ? "✓" : "—"}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-secondary"><X className="h-5 w-5" /></button>
        </div>
        {judge ? <>
          <p className="mb-2 text-sm"><b>Veredicto:</b> {String(judge.verdict ?? "—")}</p>
          <div className="mb-3 grid grid-cols-2 gap-1 text-xs sm:grid-cols-3">
            {Object.entries(ejes).map(([k, v]) => <div key={k} className="rounded bg-secondary px-2 py-1"><span className="text-muted-foreground">{k}</span><b className="float-right">{v}/5</b></div>)}
          </div>
          <p className="mb-1 text-sm"><b className="text-amber-600">Por mejorar:</b> {String(judge.gap ?? "—")}</p>
          <p className="mb-3 text-sm"><b className="text-primary">Oportunidad / promoción:</b> {String(judge.recomendacion ?? "—")} — {String(judge.motivo ?? "")}</p>
        </> : <p className="mb-3 text-sm text-muted-foreground">Sin veredicto del Juez todavía. Apretá "Evaluar última corrida".</p>}
        <h3 className="mb-1 text-sm font-bold text-foreground">Historial de corridas</h3>
        <table className="w-full text-left text-xs">
          <tbody>
            {hist.map((s, i) => <tr key={i} className="border-t border-border">
              <td className="py-1 pr-2 text-muted-foreground">{new Date(s.run_at).toLocaleString()}</td>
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
