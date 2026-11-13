import type { ReportSpec } from "@cognition/domain/agent-artifacts";
import { AgentChartView } from "@cognition/presentation/AgentChartView";

// Renderiza un ReportSpec: título + secciones (texto, tabla, gráfica). Lo que se ve en el panel derecho.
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
            <table className="w-full text-xs tabular-nums">
              <thead><tr className="border-b border-border text-left text-muted-foreground">{s.table.cols.map((c, j) => <th key={j} className="py-1 pr-3 font-medium">{c}</th>)}</tr></thead>
              <tbody>{s.table.rows.map((r, j) => <tr key={j} className="border-b border-border/50">{r.map((v, k) => <td key={k} className="py-1 pr-3 text-foreground">{v}</td>)}</tr>)}</tbody>
            </table>
          )}
        </section>
      ))}
    </div>
  );
}
