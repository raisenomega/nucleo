import { agentMeta } from "@cognition/domain/agent-meta";
import { personaFor } from "@cognition/domain/agent-personas";
import type { ReportItem } from "@cognition/domain/agent-report.types";

export interface MesaBlock { mesa: string; synthesis: string; items: ReportItem[] }

const folio = (id: string, today: string) => `JUNTA-${today.replace(/-/g, "")}-${id.slice(0, 6).toUpperCase()}`;
const firma = (items: ReportItem[]) => items.map((i) => `${personaFor(i.agentCode).persona} · ${agentMeta(i.agentCode).label}`).join("  ·  ");

// Ensambla el documento corporativo del Informe de Junta (puro): portada → resumen ejecutivo (BLUF) →
// detalle por mesa (con firma persona+posición + disclaimer "Agente IA, no humano") → diagnóstico de
// guerra → anexo con el crudo verbatim de cada agente (D6). El cómputo/narrativa viene del Edge.
export function buildReportDoc(args: {
  business: string; id: string; today: string; mesas: MesaBlock[]; brief: string; close: string; intel?: string; periodLabel?: string;
}): string {
  const { business, id, today, mesas, brief, close, intel, periodLabel } = args;
  const coo = `${personaFor("coo_virtual").persona} · ${agentMeta("coo_virtual").label}`;
  const portada = `# Informe de Junta — ${business}\n\n**Período:** ${periodLabel ?? `al ${today}`}  ·  **Emitido:** ${today}  ·  **Folio:** ${folio(id, today)}\n**Clasificación:** Confidencial — Uso interno de la Junta\n**Presentado por:** ${coo} (orquestadora del equipo de agentes IA)`;
  const detalle = mesas.map((m) => `## ${m.mesa}\n\n${m.synthesis}\n\n**Firman esta mesa:** ${firma(m.items)}  \n_Agentes IA especialistas, no humanos._`).join("\n\n");
  const annex = mesas.flatMap((m) => m.items).map((i) => `### ${agentMeta(i.agentCode).label} — ${i.mesa}\n\n${i.resultMd ?? "(sin respuesta)"}`).join("\n\n");
  const intelSec = intel && intel.trim() ? `\n\n---\n\n# Inteligencia de mercado (externa)\n\n${intel}` : "";
  return `${portada}\n\n---\n\n# Resumen ejecutivo\n\n${brief}\n\n---\n\n${detalle}\n\n---\n\n# Diagnóstico de guerra\n\n${close}${intelSec}\n\n---\n\n# Anexo — Material crudo por agente\n\n${annex}`;
}
