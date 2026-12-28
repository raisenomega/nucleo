// DIR-1a · Textos ES/EN de la landing pública del Directorio (patrón @raisen-marketing/data/copy, sin i18n global).
export type DirLang = "es" | "en";
export const DIR_COPY = {
  es: {
    heroTitle: "Conecta con negocios de todo Puerto Rico",
    heroSub: "El directorio donde los profesionales reciben solicitudes de servicio de los negocios que los necesitan: CPA, abogados, tasadores, seguros, notarios y más.",
    join: "Únete al Directorio",
    joinSoon: "El registro de profesionales abre muy pronto.",
    catsTitle: "Especialidades",
    prosTitle: "Profesionales verificados",
    prosEmpty: "Pronto verás aquí profesionales con licencia de Puerto Rico y reseñas reales.",
  },
  en: {
    heroTitle: "Connect with businesses across Puerto Rico",
    heroSub: "The directory where professionals receive service requests from the businesses that need them: CPAs, attorneys, appraisers, insurance, notaries and more.",
    join: "Join the Directory",
    joinSoon: "Professional registration opens very soon.",
    catsTitle: "Specialties",
    prosTitle: "Verified professionals",
    prosEmpty: "Soon you'll see professionals licensed in Puerto Rico with real reviews here.",
  },
} as const;
