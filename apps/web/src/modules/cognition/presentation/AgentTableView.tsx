import type { TableSpec } from "@cognition/domain/agent-artifacts";

const TH = "border border-border bg-secondary px-3 py-1.5 text-left font-medium text-muted-foreground";
const TD = "border border-border px-3 py-1.5 text-foreground";

// Tabla: artifact de tabla pura, en cuadrícula (header + celdas con bordes de columna y fila).
export function AgentTableView({ spec }: { spec: TableSpec }) {
  return (
    <div className="overflow-x-auto">
      <h2 className="font-display text-xl font-bold text-foreground">{spec.title}</h2>
      <table className="mt-3 w-full border-collapse text-sm tabular-nums">
        <thead><tr>{spec.cols.map((c, j) => <th key={j} className={TH}>{c}</th>)}</tr></thead>
        <tbody>{spec.rows.map((r, j) => <tr key={j}>{r.map((v, k) => <td key={k} className={TD}>{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
