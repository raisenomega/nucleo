// Fuentes de noticias: Google News RSS por tema (sin API key; del lado servidor no hay límite CORS). Cada ítem
// trae su fuente REAL (el publisher) y el enlace a la nota original. Legal: solo titular + fuente + enlace,
// nunca el cuerpo del artículo (procedencia obligatoria → el badge muestra el medio de origen).
export type Lang = "es" | "en";

const PARAMS: Record<Lang, string> = {
  es: "hl=es-419&gl=US&ceid=US:es-419",
  en: "hl=en-US&gl=US&ceid=US:en",
};

// Temas relevantes (todas las categorías posibles). La categoría viaja con cada ítem para el filtro/badge.
export const TOPICS = ["WORLD", "BUSINESS", "TECHNOLOGY", "NATION", "SCIENCE", "HEALTH"] as const;
export type Topic = (typeof TOPICS)[number];

export function feedUrl(topic: Topic, lang: Lang): string {
  return `https://news.google.com/rss/headlines/section/topic/${topic}?${PARAMS[lang]}`;
}
