// DIR-R12 · Copy de las acciones del perfil (4 botones) + reseñas. copy.ts está en su tope de 75 líneas.
export type DirProfileLang = "es" | "en";
export const DIR_PROFILE_COPY = {
  es: {
    actSchedule: "Agendar", actWhatsapp: "Whatsapp", actPortfolio: "Portafolio", actReviews: "Reseñas",
    heroLicense: "Licencia",
    reviewsEmpty: "Aún no tiene reseñas.", reviewsLoading: "Cargando…",
    reviewsModalTitle: "Reseñas", reviewsClose: "Cerrar",
    reviewFormTitle: "Deja tu reseña", reviewPlaceholder: "Cuenta tu experiencia (opcional)",
    reviewSubmit: "Publicar reseña", reviewSending: "Publicando…",
    reviewThanks: "¡Gracias! Tu reseña quedó publicada.", reviewError: "No se pudo publicar. Intenta de nuevo.",
    waTitle: "WhatsApp", waPlaceholder: "Número con código de país (ej. 1XXXXXXXXXX)",
    waPublic: "Mostrar públicamente en mi perfil", waHint: "Si está público, los clientes podrán escribirte por WhatsApp desde tu perfil.",
    waSave: "Guardar WhatsApp", waSaved: "Guardado",
  },
  en: {
    actSchedule: "Schedule", actWhatsapp: "Whatsapp", actPortfolio: "Portfolio", actReviews: "Reviews",
    heroLicense: "License",
    reviewsEmpty: "No reviews yet.", reviewsLoading: "Loading…",
    reviewsModalTitle: "Reviews", reviewsClose: "Close",
    reviewFormTitle: "Leave your review", reviewPlaceholder: "Share your experience (optional)",
    reviewSubmit: "Post review", reviewSending: "Posting…",
    reviewThanks: "Thanks! Your review is now live.", reviewError: "Could not post. Try again.",
    waTitle: "WhatsApp", waPlaceholder: "Number with country code (e.g. 1XXXXXXXXXX)",
    waPublic: "Show publicly on my profile", waHint: "If public, clients can message you on WhatsApp from your profile.",
    waSave: "Save WhatsApp", waSaved: "Saved",
  },
} as const;
export type DirProfileCopy = (typeof DIR_PROFILE_COPY)[DirProfileLang];
