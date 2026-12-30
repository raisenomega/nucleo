import type { DirLang } from "@directorio-public/data/copy";

// DIR-R30 · Copy de Analytics del Directorio (lado pro; el lado tenant extiende este archivo en su rebanada).
export const DIR_ANALYTICS_COPY = {
  es: {
    title: "Analytics", intro: "Tu desempeño en el Directorio.",
    received: "Solicitudes recibidas", sent: "Propuestas enviadas",
    awarded: "Adjudicados", rejected: "Rechazados", winRate: "Tasa de adjudicación",
    rating: "Rating promedio", reviews: "reseñas", income: "Ingresos", incomeSoon: "Próximamente",
  },
  en: {
    title: "Analytics", intro: "Your performance in the Directory.",
    received: "Requests received", sent: "Proposals sent",
    awarded: "Awarded", rejected: "Declined", winRate: "Win rate",
    rating: "Average rating", reviews: "reviews", income: "Income", incomeSoon: "Coming soon",
  },
} as const;
export type DirAnalyticsCopy = (typeof DIR_ANALYTICS_COPY)[DirLang];
