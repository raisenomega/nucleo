import { PBC_AREAS, PBC_ITEMS } from "@forense/domain/pbc-list";

// Lista PBC en markdown (render + PDF): por area, cada item con su estado (etiqueta por idioma). Pie:
// progreso (Listos) + disclaimer. Las etiquetas de estado llegan traducidas desde la presentacion (L).
export function pbcListMd(
  title: string, period: string, map: Record<string, string>, locale: string,
  L: { progress: string; statusLabel: (s: string) => string }, readyCount: number, total: number, disclaimer: string,
): string {
  const en = locale === "en";
  const areas = PBC_AREAS.map((a) => {
    const items = PBC_ITEMS.filter((i) => i.area === a.n).map((i) => {
      const st = map[i.code] ?? "pending";
      return `- ${i.code} ${en ? i.en : i.es} — **${L.statusLabel(st)}**`;
    }).join("\n");
    return `## ${a.n}. ${en ? a.en : a.es}\n\n${items}`;
  }).join("\n\n");
  return `# ${title}\n\n**${period}** · ${L.progress}: ${readyCount}/${total}\n\n${areas}\n\n---\n\n${disclaimer}`;
}
