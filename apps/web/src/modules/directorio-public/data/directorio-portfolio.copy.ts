import type { DirLang } from "@directorio-public/data/copy";

// DIR-R36 · Copy del Portafolio de media: manager del pro (subir/borrar) + visor carrusel del tenant.
export const DIR_PORTFOLIO_COPY = {
  es: {
    manageTitle: "Portafolio", manageIntro: "Sube fotos y videos de tus trabajos. Así te verán los clientes.",
    pickMedia: "Elegir foto o video", titleLabel: "Título", dateLabel: "Fecha", descLabel: "Descripción (opcional)",
    add: "Agregar al portafolio", uploading: "Subiendo…", empty: "Aún no has subido trabajos.",
    tooLarge: "El archivo supera 50 MB.", addErr: "No se pudo agregar. Intenta de nuevo.", delete: "Eliminar",
    viewerTitle: "Portafolio", viewerEmpty: "Este profesional aún no publicó trabajos.", loading: "Cargando…",
    prev: "Anterior", next: "Siguiente", close: "Cerrar",
  },
  en: {
    manageTitle: "Portfolio", manageIntro: "Upload photos and videos of your work. This is how clients will see you.",
    pickMedia: "Choose photo or video", titleLabel: "Title", dateLabel: "Date", descLabel: "Description (optional)",
    add: "Add to portfolio", uploading: "Uploading…", empty: "You haven't uploaded any work yet.",
    tooLarge: "The file exceeds 50 MB.", addErr: "Could not add. Try again.", delete: "Delete",
    viewerTitle: "Portfolio", viewerEmpty: "This professional hasn't posted any work yet.", loading: "Loading…",
    prev: "Previous", next: "Next", close: "Close",
  },
} as const;
export type DirPortfolioLang = DirLang;
export type DirPortfolioCopy = (typeof DIR_PORTFOLIO_COPY)[DirPortfolioLang];
