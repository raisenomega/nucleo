// DIR-R12 · Copy de las acciones del perfil (4 botones) + reseñas. copy.ts está en su tope de 75 líneas.
export type DirProfileLang = "es" | "en";
export const DIR_PROFILE_COPY = {
  es: {
    actSchedule: "Agendar", actWhatsapp: "Whatsapp", actPortfolio: "Portafolio", actReviews: "Reseñas",
    reviewsEmpty: "Aún no tiene reseñas.", reviewsLoading: "Cargando…",
  },
  en: {
    actSchedule: "Schedule", actWhatsapp: "Whatsapp", actPortfolio: "Portfolio", actReviews: "Reviews",
    reviewsEmpty: "No reviews yet.", reviewsLoading: "Loading…",
  },
} as const;
export type DirProfileCopy = (typeof DIR_PROFILE_COPY)[DirProfileLang];
