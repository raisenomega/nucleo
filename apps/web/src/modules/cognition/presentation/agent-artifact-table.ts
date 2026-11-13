import type { Artifact, ReportTable } from "@cognition/domain/agent-artifacts";

// Tabla de datos para el PDF de los formatos simples (gauge/treemap/funnel/heatmap/timeline/map).
export function artifactTable(a: Artifact): ReportTable | null {
  switch (a.kind) {
    case "gauge": return { cols: ["Métrica", "Valor"], rows: [[a.spec.label ?? a.spec.title, `${a.spec.value}${a.spec.unit ?? ""}`], ["Máximo", a.spec.max]] };
    case "treemap": return { cols: ["Nombre", "Valor"], rows: a.spec.data.map((d) => [d.name, d.value]) };
    case "funnel": return { cols: ["Etapa", "Valor"], rows: a.spec.stages.map((s) => [s.name, s.value]) };
    case "heatmap": return { cols: ["Fecha", "Valor"], rows: a.spec.days.map((d) => [d.date, d.value]) };
    case "timeline": return { cols: ["Fecha", "Evento"], rows: a.spec.events.map((e) => [e.date, e.label]) };
    case "map": return { cols: ["Punto", "Lat", "Lng"], rows: a.spec.points.map((p) => [p.label ?? "", p.lat, p.lng]) };
    default: return null;
  }
}
