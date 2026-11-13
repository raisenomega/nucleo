import type { TableSpec } from "@cognition/domain/agent-artifacts";

// Tabla: artifact de tabla pura (título + columnas + filas).
export function AgentTableView({ spec }: { spec: TableSpec }) {
  return (
    <div>
      <h2 className="font-display text-xl font-bold text-foreground">{spec.title}</h2>
      <table className="mt-3 w-full text-sm tabular-nums">
        <thead><tr className="border-b border-border text-left text-muted-foreground">{spec.cols.map((c, j) => <th key={j} className="py-1.5 pr-3 font-medium">{c}</th>)}</tr></thead>
        <tbody>{spec.rows.map((r, j) => <tr key={j} className="border-b border-border/50">{r.map((v, k) => <td key={k} className="py-1.5 pr-3 text-foreground">{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
