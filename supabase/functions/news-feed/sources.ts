export type Lang = "es" | "en";
export type Feed = { url: string; source: string; category: string };

// RSS legales de medios que SÍ traen imagen (media:thumbnail/content/enclosure) + enlace a la nota original.
// Del lado servidor no hay límite CORS. Solo se usa titular + fuente + miniatura + resumen corto (nunca el
// cuerpo del artículo). La fuente (publisher) va como badge de procedencia; la categoría da variedad.
export const FEEDS: Record<Lang, Feed[]> = {
  es: [
    { url: "https://feeds.bbci.co.uk/mundo/rss.xml", source: "BBC Mundo", category: "world" },
    { url: "https://cnnespanol.cnn.com/feed/", source: "CNN Español", category: "general" },
    { url: "https://www.france24.com/es/rss", source: "France 24", category: "world" },
  ],
  en: [
    { url: "https://feeds.bbci.co.uk/news/world/rss.xml", source: "BBC News", category: "world" },
    { url: "https://www.theguardian.com/world/rss", source: "The Guardian", category: "world" },
    { url: "https://feeds.npr.org/1001/rss.xml", source: "NPR", category: "general" },
    { url: "https://www.theguardian.com/uk/business/rss", source: "The Guardian", category: "business" },
    { url: "https://feeds.bbci.co.uk/news/technology/rss.xml", source: "BBC News", category: "technology" },
  ],
};

// Categorías del Hub por id (RSS legal/gratis con imagen, ES+EN). El front manda el id; el feed vive aquí.
// Solo las cableadas aparecen; el resto son esqueleto en el front. Verificadas en vivo (imagen + fecha fresca).
export const CATEGORIES: Record<string, Record<Lang, Feed[]>> = {
  deportes: {
    es: [{ url: "https://www.mundodeportivo.com/rss/home.xml", source: "Mundo Deportivo", category: "deportes" }],
    en: [{ url: "https://feeds.bbci.co.uk/sport/rss.xml", source: "BBC Sport", category: "deportes" }],
  },
  finanzas: {
    es: [{ url: "https://e00-expansion.uecdn.es/rss/portada.xml", source: "Expansión", category: "finanzas" }],
    en: [{ url: "https://www.theguardian.com/uk/business/rss", source: "The Guardian", category: "finanzas" }],
  },
  tecnologia: {
    es: [{ url: "https://www.xataka.com/index.xml", source: "Xataka", category: "tecnologia" }],
    en: [{ url: "https://feeds.bbci.co.uk/news/technology/rss.xml", source: "BBC News", category: "tecnologia" }],
  },
  entretenimiento: {
    es: [{ url: "https://www.20minutos.es/rss/gente/", source: "20minutos", category: "entretenimiento" }],
    en: [{ url: "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml", source: "BBC News", category: "entretenimiento" }],
  },
  ciencia: {
    es: [{ url: "https://www.20minutos.es/rss/ciencia/", source: "20minutos", category: "ciencia" }],
    en: [{ url: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml", source: "BBC News", category: "ciencia" }],
  },
  salud: {
    es: [{ url: "https://www.20minutos.es/rss/salud/", source: "20minutos", category: "salud" }],
    en: [{ url: "https://feeds.bbci.co.uk/news/health/rss.xml", source: "BBC News", category: "salud" }],
  },
  cultura: {
    es: [{ url: "https://www.20minutos.es/rss/cultura/", source: "20minutos", category: "cultura" }],
    en: [{ url: "https://www.theguardian.com/culture/rss", source: "The Guardian", category: "cultura" }],
  },
  viajes: {
    es: [{ url: "https://www.20minutos.es/rss/viajes/", source: "20minutos", category: "viajes" }],
    en: [{ url: "https://www.theguardian.com/travel/rss", source: "The Guardian", category: "viajes" }],
  },
  cristianismo: {
    es: [{ url: "https://www.aciprensa.com/rss/noticias.xml", source: "ACI Prensa", category: "cristianismo" }],
    en: [{ url: "https://www.christianpost.com/rss", source: "The Christian Post", category: "cristianismo" }],
  },
};

// Periódicos locales por id (RSS legal/gratis). El front manda el id; el feed vive aquí (evita SSRF).
export type Paper = { url: string; source: string };
export const PAPERS: Record<string, Paper> = {
  elnuevodia: { url: "https://www.elnuevodia.com/arc/outboundfeeds/rss/?outputType=xml", source: "El Nuevo Día" },
  primerahora: { url: "https://www.primerahora.com/arc/outboundfeeds/rss/?outputType=xml", source: "Primera Hora" },
  elvocero: { url: "https://www.elvocero.com/search/?f=rss", source: "El Vocero" },
  metropr: { url: "https://www.metro.pr/arc/outboundfeeds/rss/?outputType=xml", source: "Metro PR" },
};
