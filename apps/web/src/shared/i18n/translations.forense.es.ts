import type { TranslationKey } from "./translations.keys";

// Namespace Optimizer Fiscal Forense (FF-1 — sesión del sidebar + teaser/upsell honesto).
export const esForense: Record<Extract<TranslationKey,
  | "navForense" | "forenseTag" | "forenseHeadline" | "forenseLine"
  | "forenseCta" | "forenseBarCta" | "forenseActiveTitle" | "forenseActiveBody">, string> = {
  navForense: "Equipo Forense",
  forenseTag: "Add-on",
  forenseHeadline: "Tu equipo forense fiscal, siempre listo",
  forenseLine: "Equipo Forense es un add-on de Planes: cada mes prepara tu paquete fiscal del período con tus libros reales. El aviso de vencimientos es gratis.",
  forenseCta: "Ver Planes",
  forenseBarCta: "Conócelo",
  forenseActiveTitle: "Add-on activo",
  forenseActiveBody: "Tus sesiones mensuales del Equipo Forense aparecerán aquí.",
};
