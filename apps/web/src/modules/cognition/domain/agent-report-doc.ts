import { agentMeta } from "@cognition/domain/agent-meta";
import { personaFor } from "@cognition/domain/agent-personas";
import type { ReportItem } from "@cognition/domain/agent-report.types";

export interface MesaBlock { mesa: string; synthesis: string; items: ReportItem[] }

const COUNTRY: Record<string, string> = { PR: "Puerto Rico", US: "Estados Unidos", MX: "México", CO: "Colombia", PE: "Perú", VE: "Venezuela" };
const folio = (id: string, today: string) => `JUNTA-${today.replace(/-/g, "")}-${id.slice(0, 6).toUpperCase()}`;
const firma = (items: ReportItem[]) => items.map((i) => `${personaFor(i.agentCode).persona} · ${agentMeta(i.agentCode).label}`).join("  ·  ");

// Ensambla el documento corporativo del Informe de Junta (puro): portada → resumen ejecutivo (BLUF) →
// detalle por mesa (con firma persona+posición + disclaimer "Agente IA, no humano") → diagnóstico de
// guerra → inteligencia externa (SIN anexo: la síntesis ya trae el oro, el crudo duplicaba el cuerpo).
export function buildReportDoc(args: {
  business: string; id: string; today: string; mesas: MesaBlock[]; brief: string; close: string; intel?: string; periodLabel?: string; country?: string;
}): string {
  const { business, id, today, mesas, brief, close, intel, periodLabel, country } = args;
  const coo = `${personaFor("coo_virtual").persona} · ${agentMeta("coo_virtual").label}`;
  const pais = country ? (COUNTRY[country] ?? country) : "";
  const portada = `# Informe de Junta — ${business}\n\n**Período:** ${periodLabel ?? `al ${today}`}  ·  **Emitido:** ${today}  ·  **Folio:** ${folio(id, today)}\n**Clasificación:** Confidencial — Uso interno de la Junta${pais ? `\n**Jurisdicción:** ${pais}` : ""}\n**Presentado por:** ${coo} (orquestadora del equipo de agentes IA)`;
  const detalle = mesas.map((m) => `## ${m.mesa}\n\n${m.synthesis}\n\n**Firman esta mesa:** ${firma(m.items)}  \n_Agentes IA especialistas, no humanos._`).join("\n\n");
  const metodologia = `_Nota de metodología: todas las cifras vienen de las herramientas reales de cada agente o de fuentes citadas; nada se inventa, promedia ni suaviza. Donde una herramienta no tiene histórico, se declara el vacío en vez de fabricar una tendencia; donde dos agentes difieren por fuente, se preservan ambas lecturas._`;
  const intelSec = intel && intel.trim() ? `\n\n---\n\n# Inteligencia de mercado (externa)\n\n${intel}` : "";
  return `${portada}\n\n${metodologia}\n\n---\n\n# Resumen ejecutivo\n\n${brief}\n\n---\n\n${detalle}\n\n---\n\n# Diagnóstico de guerra\n\n${close}${intelSec}`;
}
