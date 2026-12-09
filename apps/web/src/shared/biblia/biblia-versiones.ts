// Versiones de la Biblia en español LEGALES y GRATIS (bible-api.com). Ley global: solo contenido legal/gratis;
// RV-1960/NTV/LBLA son copyright y NO se usan sin API licenciada autorizada. Cada versión lleva su badge de
// licencia/procedencia (procedencia obligatoria). El id es el `translation` que acepta la API.
export type BibleVersion = { id: string; name: string; badge: string };

export const BIBLE_VERSIONS: BibleVersion[] = [
  { id: "rv1909", name: "Reina-Valera 1909", badge: "Dominio público · bible-api.com" },
  { id: "bes", name: "Biblia en Español Sencillo", badge: "CC BY 4.0 · AudioBiblia.org" },
  { id: "pddpt", name: "Palabra de Dios para Ti", badge: "CC BY-SA 4.0 · Asoc. Bíblica Latinoamericana" },
  { id: "vbl", name: "Versión Biblia Libre", badge: "CC BY-SA 4.0 · bible-api.com" },
];

export function versionBadge(id: string): string {
  return BIBLE_VERSIONS.find((v) => v.id === id)?.badge ?? "bible-api.com";
}
