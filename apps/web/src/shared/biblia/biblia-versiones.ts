// Versiones de la Biblia LEGALES y GRATIS (bible-api.com), por idioma. Ley global: solo contenido legal/gratis;
// RV-1960/NTV/LBLA son copyright y NO se usan sin API licenciada autorizada. Cada versión lleva su badge de
// licencia/procedencia (procedencia obligatoria). El id es el `translation` que acepta la API. El idioma de la
// app elige el juego ES o EN (el texto de la Biblia sigue el toggle global ES/EN de la app).
export type BibleVersion = { id: string; name: string; badge: string };

const ES_VERSIONS: BibleVersion[] = [
  { id: "rv1909", name: "Reina-Valera 1909", badge: "Dominio público · bible-api.com" },
  { id: "bes", name: "Biblia en Español Sencillo", badge: "CC BY 4.0 · AudioBiblia.org" },
  { id: "pddpt", name: "Palabra de Dios para Ti", badge: "CC BY-SA 4.0 · Asoc. Bíblica Latinoamericana" },
  { id: "vbl", name: "Versión Biblia Libre", badge: "CC BY-SA 4.0 · bible-api.com" },
];

const EN_VERSIONS: BibleVersion[] = [
  { id: "web", name: "World English Bible", badge: "Public domain · bible-api.com" },
  { id: "kjv", name: "King James Version", badge: "Public domain · bible-api.com" },
  { id: "asv", name: "American Standard Version", badge: "Public domain (1901) · bible-api.com" },
  { id: "bsb", name: "Berean Standard Bible", badge: "Public domain · bible-api.com" },
];

export function versionsFor(locale: string): BibleVersion[] {
  return locale === "en" ? EN_VERSIONS : ES_VERSIONS;
}

export function defaultVersion(locale: string): string {
  return locale === "en" ? "web" : "rv1909";
}

export function versionBadge(id: string): string {
  return [...ES_VERSIONS, ...EN_VERSIONS].find((v) => v.id === id)?.badge ?? "bible-api.com";
}
