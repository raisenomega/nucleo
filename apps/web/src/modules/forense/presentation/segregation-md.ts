import { SEG_FUNCTIONS, type SegConflict } from "@forense/domain/segregation";

// Matriz de segregación en markdown (render + PDF): cada función con su responsable + sección de conflictos
// detectados (persona + regla + severidad). Pie con disclaimer. Las etiquetas llegan traducidas desde L.
export function segregationMd(
  title: string, map: Record<string, { personId: string; personName: string }>, locale: string,
  conflicts: SegConflict[],
  L: { unassigned: string; functions: string; conflicts: string; none: string; critical: string; minor: string },
  disclaimer: string,
): string {
  const en = locale === "en";
  const rows = SEG_FUNCTIONS.map((f) => {
    const a = map[f.code];
    return `- ${f.code} ${en ? f.en : f.es} — **${a?.personName || L.unassigned}**`;
  }).join("\n");
  const conf = conflicts.length === 0
    ? L.none
    : conflicts.map((c) => `- ${c.personName}: ${en ? c.rule.en : c.rule.es} *(${c.rule.severity === "critical" ? L.critical : L.minor})*`).join("\n");
  return `# ${title}\n\n## ${L.functions}\n\n${rows}\n\n## ${L.conflicts}\n\n${conf}\n\n---\n\n${disclaimer}`;
}
