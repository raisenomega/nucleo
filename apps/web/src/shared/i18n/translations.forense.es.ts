import type { TranslationKey } from "./translations.keys";

// Namespace Optimizer Fiscal Forense (FF-1 — sidebar + teaser/upsell honesto + modal comercial).
export const esForense: Record<Extract<TranslationKey,
  | "navForense" | "forenseTag" | "forenseHeadline" | "forenseLine" | "forenseWhat"
  | "forenseCta" | "forenseBarCta" | "forenseClose" | "forenseModalIntro" | "forenseModalWedge" | "forenseModalClose"
  | "forenseBen1" | "forenseBen2" | "forenseBen3" | "forenseBen4" | "forenseBen5" | "forenseBen6"
  | "forenseActiveTitle" | "forenseActiveBody">, string> = {
  navForense: "Equipo Forense",
  forenseTag: "Add-on",
  forenseHeadline: "Tu equipo forense fiscal, siempre listo",
  forenseLine: "Equipo Forense es un add-on de Planes: cada mes prepara tu paquete fiscal del período con tus libros reales — entregas auto-llenas y actualizadas, sin que nadie las escriba. El aviso de vencimientos es gratis.",
  forenseWhat: "¿Qué es el Equipo Forense?",
  forenseCta: "Ver Planes",
  forenseBarCta: "Conócelo",
  forenseClose: "Cerrar",
  forenseModalIntro: "El Equipo Forense es tu add-on fiscal de alto nivel. Cada mes, de forma automática, arma el paquete fiscal de tu negocio a partir de tus libros reales — el trabajo que un Auditor, un Contralor y un Oficial de Rentas harían a mano, listo y actualizado sin que muevas un dedo.",
  forenseModalWedge: "No compite con otro software de contabilidad. Compite con el trabajo manual que hoy no se hace — el que deja deducciones sobre la mesa y te agarra sin defensa cuando llega la auditoría.",
  forenseModalClose: "Actívalo en Planes. El aviso de cumplimiento es gratis; el paquete optimizado se desbloquea mes a mes, y solo pagas los meses que necesitas.",
  forenseBen1: "Documentos de cumplimiento auto-poblados con tus libros reales, sin que nadie los escriba.",
  forenseBen2: "Detección de deducciones no tomadas y recuperación de sobrepagos (hasta 3 años atrás).",
  forenseBen3: "Paquete fiscal del período listo cada mes: IVU, planilla, cierre — siempre al día.",
  forenseBen4: "Defensa pre-auditoría armada: citas estatutarias + respaldo documental.",
  forenseBen5: "Orquesta a tu Auditor, Contralor y Oficial de Rentas: tres especialistas, una entrega.",
  forenseBen6: "Aviso de vencimientos (IVU, planillas) siempre visible y gratis, pagues o no.",
  forenseActiveTitle: "Add-on activo",
  forenseActiveBody: "Tus sesiones mensuales del Equipo Forense aparecerán aquí.",
};
