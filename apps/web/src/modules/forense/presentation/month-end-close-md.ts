import { CLOSE_PHASES, CLOSE_TASKS } from "@forense/domain/month-end-close";

// Lista de Cierre de Mes en markdown (render + PDF): por fase, cada tarea con su estado (etiqueta por idioma).
// Pie: progreso + disclaimer. Las etiquetas de estado llegan traducidas desde la presentacion (L).
export function monthEndCloseMd(
  title: string, period: string, map: Record<string, string>, locale: string,
  L: { progress: string; statusLabel: (s: string) => string }, doneCount: number, total: number, disclaimer: string,
): string {
  const en = locale === "en";
  const phases = CLOSE_PHASES.map((p) => {
    const tasks = CLOSE_TASKS.filter((t) => t.phase === p.n).map((t) => {
      const st = map[t.code] ?? "pending";
      return `- ${t.code} ${en ? t.en : t.es} — **${L.statusLabel(st)}**`;
    }).join("\n");
    return `## ${p.n}. ${en ? p.en : p.es}\n\n${tasks}`;
  }).join("\n\n");
  return `# ${title}\n\n**${period}** · ${L.progress}: ${doneCount}/${total}\n\n${phases}\n\n---\n\n${disclaimer}`;
}
