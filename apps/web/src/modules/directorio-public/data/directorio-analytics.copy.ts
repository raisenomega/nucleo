import type { DirLang } from "@directorio-public/data/copy";

// DIR-R30 · Copy de Analytics del Directorio (lado pro; el lado tenant extiende este archivo en su rebanada).
export const DIR_ANALYTICS_COPY = {
  es: {
    title: "Analytics", intro: "Tu desempeño en el Directorio.",
    received: "Solicitudes recibidas", sent: "Propuestas enviadas",
    awarded: "Adjudicados", rejected: "Rechazados", winRate: "Tasa de adjudicación",
    rating: "Rating promedio", reviews: "reseñas", income: "Ingresos", incomeSoon: "Próximamente",
    tIntro: "Tu actividad en el Directorio.", tPublished: "Solicitudes publicadas",
    tOpps: "Oportunidades publicadas", tProposals: "Propuestas recibidas", tAwarded: "Adjudicadas",
    detailHint: "Haz clic en una tarjeta para ver el detalle.", noRecords: "Sin registros.",
    awardedTo: "Adjudicado a", proposalFrom: "Propuesta de", proposalsWord: "propuestas",
    awardedChip: "Adjudicada", loadingDetail: "Cargando…",
  },
  en: {
    title: "Analytics", intro: "Your performance in the Directory.",
    received: "Requests received", sent: "Proposals sent",
    awarded: "Awarded", rejected: "Declined", winRate: "Win rate",
    rating: "Average rating", reviews: "reviews", income: "Income", incomeSoon: "Coming soon",
    tIntro: "Your activity in the Directory.", tPublished: "Requests posted",
    tOpps: "Opportunities posted", tProposals: "Proposals received", tAwarded: "Awarded",
    detailHint: "Click a card to see the detail.", noRecords: "No records.",
    awardedTo: "Awarded to", proposalFrom: "Proposal from", proposalsWord: "proposals",
    awardedChip: "Awarded", loadingDetail: "Loading…",
  },
} as const;
export type DirAnalyticsCopy = (typeof DIR_ANALYTICS_COPY)[DirLang];
