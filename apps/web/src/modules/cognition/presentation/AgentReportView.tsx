import type { ReportSpec } from "@cognition/domain/agent-artifacts";
import { AgentChartView } from "@cognition/presentation/AgentChartView";

const TH = "border border-border bg-secondary px-3 py-1.5 text-left font-medium text-muted-foreground";
const TD = "border border-border px-3 py-1.5 text-foreground";

// Renderiza un ReportSpec: título + secciones (texto, gráfica, tabla en cuadrícula). Panel derecho.
export function AgentReportView({ spec }: { spec: ReportSpec }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-foreground">{spec.title}</h2>
        {spec.subtitle && <p className="text-sm text-muted-foreground">{spec.subtitle}</p>}
      </div>
      {spec.sections.map((s, i) => (
        <section key={i} className="space-y-2">
          <h3 className="font-display text-sm font-bold text-foreground">{s.heading}</h3>
          {s.body && <p className="text-sm leading-relaxed text-muted-foreground">{s.body}</p>}
          {s.chart && <div className="rounded-lg border border-border p-3"><AgentChartView spec={s.chart} /></div>}
          {s.table && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs tabular-nums">
                <thead><tr>{s.table.cols.map((c, j) => <th key={j} className={TH}>{c}</th>)}</tr></thead>
                <tbody>{s.table.rows.map((r, j) => <tr key={j}>{r.map((v, k) => <td key={k} className={TD}>{v}</td>)}</tr>)}</tbody>
              </table>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
