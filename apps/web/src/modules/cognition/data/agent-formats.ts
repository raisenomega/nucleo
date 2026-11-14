// Catálogo de burbujas de salida (ArtifactMode) para el glosario: qué muestra cada vista en el panel
// derecho. Bilingüe (es/en). El nombre reutiliza las claves i18n de los chips del composer.
import type { ArtifactMode } from "@cognition/domain/agent-artifacts";
import type { TranslationKey } from "@shared/i18n";

export interface AgentFormat { kind: ArtifactMode; icon: string; nameKey: TranslationKey; es: string; en: string }

export const FORMATS: AgentFormat[] = [
  { kind: "text", icon: "MessageSquare", nameKey: "agModeText", es: "Respuesta en prosa, sin panel lateral.", en: "Prose answer, no side panel." },
  { kind: "chart", icon: "BarChart3", nameKey: "agModeChart", es: "Gráfica de barras, líneas, área o pastel.", en: "Bar, line, area or pie chart." },
  { kind: "metrics", icon: "LayoutGrid", nameKey: "agModeMetrics", es: "Tarjetas KPI con valor, variación y mini-tendencia.", en: "KPI tiles with value, delta and sparkline." },
  { kind: "table", icon: "Table", nameKey: "agModeTable", es: "Tabla de columnas y filas con cifras.", en: "Table of columns and rows with figures." },
  { kind: "chart3d", icon: "Box", nameKey: "agMode3d", es: "Barras en 3D navegables.", en: "Navigable 3D bars." },
  { kind: "gauge", icon: "Gauge", nameKey: "agModeGauge", es: "Medidor de un valor contra su meta (%, etc.).", en: "Dial of one value against its target (%, etc.)." },
  { kind: "treemap", icon: "LayoutDashboard", nameKey: "agModeTreemap", es: "Rectángulos proporcionales por peso (composición).", en: "Proportional rectangles by weight (composition)." },
  { kind: "funnel", icon: "Filter", nameKey: "agModeFunnel", es: "Etapas de conversión de mayor a menor.", en: "Conversion stages, largest to smallest." },
  { kind: "heatmap", icon: "Grid3x3", nameKey: "agModeHeatmap", es: "Calendario con intensidad diaria por color.", en: "Calendar with daily intensity by color." },
  { kind: "timeline", icon: "Milestone", nameKey: "agModeTimeline", es: "Línea de tiempo de eventos y vencimientos.", en: "Timeline of events and due dates." },
  { kind: "map", icon: "Map", nameKey: "agModeMap", es: "Puntos geográficos sobre un mapa.", en: "Geographic points on a map." },
  { kind: "report", icon: "FileText", nameKey: "agModeReport", es: "Reporte con secciones, tablas y gráficas; exporta a PDF.", en: "Report with sections, tables and charts; exports to PDF." },
];
