// Capa de Artifacts: specs que el agente emite en un bloque ```chart / ```report (datos reales de sus tools).
// Pure: sin supabase ni SDK. El frontend parsea, renderiza (Recharts) y exporta (PDF).
export type ArtifactMode = "text" | "chart" | "report";
export type ChartType = "bar" | "line" | "area" | "pie";

export interface ChartSpec {
  type: ChartType; title: string; xKey: string;
  series: { key: string; label: string }[];
  data: Record<string, string | number>[];
}
export interface ReportTable { cols: string[]; rows: (string | number)[][] }
export interface ReportSection { heading: string; body?: string; table?: ReportTable; chart?: ChartSpec }
export interface ReportSpec { title: string; subtitle?: string; sections: ReportSection[] }
export type Artifact = { kind: "chart"; spec: ChartSpec } | { kind: "report"; spec: ReportSpec };

// Agentes de las mesas de análisis que pueden producir artifacts (gráficas/reportes). El resto, texto.
const ARTIFACT_AGENTS = new Set(["cfo_virtual", "contralor", "benchmark", "ma_valuation", "coo_virtual"]);
export const canArtifact = (code: string): boolean => ARTIFACT_AGENTS.has(code);

// Extrae un bloque ```chart|```report de la respuesta; devuelve el artifact + el texto sin el bloque.
export function parseArtifact(reply: string): { artifact: Artifact | null; text: string } {
  const m = reply.match(/```(chart|report)\s*([\s\S]*?)```/);
  if (!m) return { artifact: null, text: reply };
  try {
    const spec = JSON.parse((m[2] ?? "").trim());
    const kind = m[1] === "report" ? "report" : "chart";
    return { artifact: { kind, spec } as Artifact, text: reply.replace(m[0], "").trim() };
  } catch { return { artifact: null, text: reply }; }
}
