import type { PkgFull } from "@forense/presentation/ForensePackageView";

// Consolida el paquete en el markdown que consumen el render y el PDF de agentes (idéntico al informe de
// junta): encabezado con jurisdicción/modo + procedencia, las 3 secciones, y el disclaimer UPL al pie.
export function forensePackageMd(
  data: PkgFull,
  title: string,
  labels: { auditor: string; contralor: string; oficial: string },
  originLabel: string,
  disclaimer: string,
): string {
  const p = data.package;
  const badges = (data.provenance?.source_badges ?? []).join(" · ");
  const header = [
    `# ${title}`,
    `**Jurisdicción:** ${p.country ?? "PR"} · **Modo:** ${p.mode ?? ""}`,
    badges ? `**${originLabel}:** ${badges}` : "",
  ].filter(Boolean).join("\n\n");
  const body = [
    `## ${labels.auditor}\n\n${p.sections.auditor}`,
    `## ${labels.contralor}\n\n${p.sections.contralor}`,
    `## ${labels.oficial}\n\n${p.sections.oficial}`,
  ].join("\n\n");
  return `${header}\n\n${body}\n\n---\n\n${disclaimer}`;
}
