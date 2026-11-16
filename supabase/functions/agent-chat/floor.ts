// PISO DETERMINISTA del Informe: formatea el dato REAL de las tools en un mínimo-viable de mesa, SIN modelo.
// Es el suelo del "nunca menos": cuando la generación cae (timeout) o abdica (stub), la junta ve ESTO en vez
// de un blanco. No inventa, no narra, no llama a la IA — solo tabula lo que las herramientas devolvieron.
type Section = { tool: string; data: unknown };

const fmt = (v: unknown): string =>
  v == null ? "—" : typeof v === "object" ? "…" : String(v).slice(0, 48).replace(/\|/g, "/").replace(/\n/g, " ");

const tableOf = (rows: Record<string, unknown>[]): string => {
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))].slice(0, 6);
  const head = `| ${keys.join(" | ")} |`;
  const sep = `| ${keys.map(() => "---").join(" | ")} |`;
  const body = rows.slice(0, 12).map((r) => `| ${keys.map((k) => fmt(r[k])).join(" | ")} |`).join("\n");
  return `${head}\n${sep}\n${body}`;
};

const kvOf = (o: Record<string, unknown>): string =>
  Object.entries(o).slice(0, 14).map(([k, v]) => `- **${k}:** ${fmt(v)}`).join("\n");

function block(s: Section): string {
  const d = s.data;
  if (Array.isArray(d) && d.length && typeof d[0] === "object") return `**${s.tool}**\n\n${tableOf(d as Record<string, unknown>[])}`;
  if (Array.isArray(d)) return `**${s.tool}:** ${d.length ? d.map(fmt).join(", ") : "(sin filas)"}`;
  if (d && typeof d === "object") return `**${s.tool}**\n\n${kvOf(d as Record<string, unknown>)}`;
  return `**${s.tool}:** ${fmt(d)}`;
}

const hasData = (s: Section): boolean => s.data != null && !(Array.isArray(s.data) && s.data.length === 0);

// Markdown mínimo-viable a partir de los resultados crudos de las tools de dato del agente.
export function floorFrom(mesa: string, sections: Section[]): string {
  const withData = sections.filter(hasData);
  const gaps = sections.filter((s) => !hasData(s)).map((s) => s.tool);
  const body = withData.length
    ? withData.map(block).join("\n\n")
    : "_Sin datos disponibles en las herramientas de esta mesa esta corrida._";
  const gapNote = gaps.length ? `\n\n> Herramientas sin datos esta corrida: ${gaps.join(", ")}.` : "";
  return `### ${mesa} — piso de datos (la generación completa no estuvo disponible esta corrida)\n\n` +
    `> Mínimo determinista a partir del dato REAL de las herramientas; sin análisis narrativo. El dato es correcto; falta la lectura.\n\n` +
    `${body}${gapNote}`;
}
