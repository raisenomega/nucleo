import { agentMeta } from "@cognition/domain/agent-meta";
import { personaFor } from "@cognition/domain/agent-personas";

export type BoardMsg = { author_agent: string; to_agent: string | null; kind: string; text: string; round: number; created_at: string };

// Firma de cada aporte: NOMBRE HUMANO del agente + su posición (subtítulo). Pura (sin React).
export const boardAuthor = (code: string) => ({ name: personaFor(code).persona, role: agentMeta(code).label });

// Ensambla los aportes del pizarrón (sin el COO) como UN documento markdown estilo informe —
// sin bloques/tarjetas: cada aporte es una sección firmada, consistente con el chat del agente.
export function boardContribMd(msgs: BoardMsg[]): string {
  return msgs
    .filter((m) => m.author_agent !== "coo_virtual" && m.kind !== "sintesis")
    .map((m) => {
      const a = boardAuthor(m.author_agent);
      const to = m.to_agent ? ` → **${personaFor(m.to_agent).persona}**` : "";
      return `**${a.name}** · ${a.role}${to}\n\n${m.text}`;
    })
    .join("\n\n");
}

// Documento consolidado = la conversación de los agentes PRIMERO y el cierre del COO al FINAL.
// Es lo que se muestra al terminar y lo que se imprime/persiste como hilo reabrible.
export function boardFullDoc(msgs: BoardMsg[], cooMd: string, en: boolean): string {
  const contrib = boardContribMd(msgs);
  const convH = en ? "## What the agents contributed" : "## Lo que aportaron los agentes";
  const cooH = en ? "## COO summary" : "## Síntesis del COO";
  return `${contrib ? `${convH}\n\n${contrib}\n\n---\n\n` : ""}${cooH}\n\n${cooMd}`;
}
