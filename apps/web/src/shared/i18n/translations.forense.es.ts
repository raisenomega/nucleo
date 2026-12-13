import type { TranslationKey } from "./translations.keys";

// Namespace Optimizer Fiscal Forense (FF-1 — sesión del sidebar + teaser/upsell honesto).
export const esForense: Record<Extract<TranslationKey,
  | "navForense" | "forenseTag" | "forenseHeadline" | "forenseIntro"
  | "forenseB1" | "forenseB2" | "forenseB3" | "forenseCta" | "forenseNote"
  | "forenseActiveTitle" | "forenseActiveBody">, string> = {
  navForense: "Equipo Forense",
  forenseTag: "Add-on",
  forenseHeadline: "Tu equipo forense fiscal, siempre listo",
  forenseIntro: "Activa el add-on y cada mes NÚCLEO prepara tu paquete fiscal del período (IVU, planilla, cierre), detecta deducciones no tomadas y arma tu defensa pre-auditoría — orquestando a tu Auditor, Contralor y Oficial de Rentas.",
  forenseB1: "Documentos de cumplimiento auto-poblados con tus libros reales.",
  forenseB2: "Detección de deducciones y recuperación de sobrepagos (hasta 3 años atrás).",
  forenseB3: "Aviso de vencimientos (IVU, planillas) siempre visible, gratis.",
  forenseCta: "Ver Planes",
  forenseNote: "Requiere Contabilidad de partida doble activa. El aviso de cumplimiento es gratis; el paquete optimizado se desbloquea por mes.",
  forenseActiveTitle: "Add-on activo",
  forenseActiveBody: "Tus sesiones mensuales del Equipo Forense aparecerán aquí.",
};
