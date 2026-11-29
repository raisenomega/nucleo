// Capa de Artifacts: specs que el agente emite en un bloque cercado (datos reales de sus tools).
// Pure. El frontend parsea, renderiza (Recharts/3D/Leaflet) y exporta (PDF).
export type ArtifactMode = "text" | "chart" | "chart3d" | "metrics" | "table" | "gauge" | "treemap" | "funnel" | "heatmap" | "timeline" | "map" | "report";
export type ChartType = "bar" | "line" | "area" | "pie";

export interface ChartSpec { type: ChartType; title: string; xKey: string; series: { key: string; label: string }[]; data: Record<string, string | number>[]; }
export interface ReportTable { cols: string[]; rows: (string | number)[][] }
export interface TableSpec { title: string; cols: string[]; rows: (string | number)[][] }
export interface Metric { label: string; value: string | number; delta?: string; spark?: number[] }
export interface MetricsSpec { title: string; metrics: Metric[] }
export interface GaugeSpec { title: string; value: number; max: number; label?: string; unit?: string }
export interface NameValue { name: string; value: number }
export interface TreemapSpec { title: string; data: NameValue[] }
export interface FunnelSpec { title: string; stages: NameValue[] }
export interface HeatmapSpec { title: string; days: { date: string; value: number }[] }
export interface TimelineSpec { title: string; events: { date: string; label: string; detail?: string }[] }
export interface MapPoint { lat: number; lng: number; label?: string; value?: number }
export interface MapSpec { title: string; points: MapPoint[] }
export interface ReportSection { heading: string; body?: string; table?: ReportTable; chart?: ChartSpec }
export interface ReportSpec { title: string; subtitle?: string; sections: ReportSection[] }
export type Artifact =
  | { kind: "chart"; spec: ChartSpec } | { kind: "chart3d"; spec: ChartSpec }
  | { kind: "metrics"; spec: MetricsSpec } | { kind: "table"; spec: TableSpec }
  | { kind: "gauge"; spec: GaugeSpec } | { kind: "treemap"; spec: TreemapSpec }
  | { kind: "funnel"; spec: FunnelSpec } | { kind: "heatmap"; spec: HeatmapSpec }
  | { kind: "timeline"; spec: TimelineSpec } | { kind: "map"; spec: MapSpec }
  | { kind: "report"; spec: ReportSpec };

const ARTIFACT_AGENTS = new Set(["cfo_virtual", "contralor", "benchmark", "ma_valuation", "coo_virtual", "contador"]);
export const canArtifact = (code: string): boolean => ARTIFACT_AGENTS.has(code);

// Agentes de investigación que pueden buscar en la web (opt-in por chip): citan fuentes externas.
const WEB_SEARCH_AGENTS = new Set(["oficial_rentas", "legal_pr", "geopolitica", "benchmark", "aduanas_pr", "ma_valuation", "safety", "procurement"]);
export const canWebSearch = (code: string): boolean => WEB_SEARCH_AGENTS.has(code);

const KINDS = "chart3d|chart|report|metrics|table|gauge|treemap|funnel|heatmap|timeline|map";

// Extrae el bloque del artifact de la respuesta; devuelve el artifact + el texto sin el bloque.
export function parseArtifact(reply: string): { artifact: Artifact | null; text: string } {
  const m = reply.match(new RegExp("```(" + KINDS + ")\\s*([\\s\\S]*?)```"));
  if (!m) return { artifact: null, text: reply };
  try {
    const spec = JSON.parse((m[2] ?? "").trim());
    return { artifact: { kind: m[1], spec } as Artifact, text: reply.replace(m[0], "").trim() };
  } catch { return { artifact: null, text: reply }; }
}
