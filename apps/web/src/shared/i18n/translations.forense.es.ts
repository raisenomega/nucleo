import type { TranslationKey } from "./translations.keys";

// Namespace Optimizer Fiscal Forense (FF-1 teaser/modal + FF-2 modo forense + consentimiento).
export const esForense: Record<Extract<TranslationKey,
  | "navForense" | "forenseTag" | "forenseHeadline" | "forenseLine" | "forenseWhat"
  | "forenseCta" | "forenseBarCta" | "forenseClose" | "forenseModalIntro" | "forenseModalWedge" | "forenseModalClose"
  | "forenseBen1" | "forenseBen2" | "forenseBen3" | "forenseBen4" | "forenseBen5" | "forenseBen6"
  | "forenseModeTitle" | "forenseModeCurrent" | "forenseModeConfigure" | "forenseModeSave"
  | "forenseMode_off" | "forenseMode_conservative" | "forenseMode_aggressive"
  | "forenseConsent1" | "forenseConsent2" | "forenseConsent3"
  | "forenseComplianceTag" | "forenseDue" | "forenseEstimate" | "forenseFormsTitle" | "forenseFormsHint" | "forenseLegalFirst"
  | "forenseTabResumen" | "forenseTabPaquetes" | "forenseTabModo" | "forenseTabFuentes" | "forenseTabDeducciones" | "forenseTabCompartir"
  | "forenseEstadoTitle" | "forenseEstadoBody" | "forenseSoon" | "forenseModoLocked">, string> = {
  navForense: "Equipo Forense",
  forenseTag: "Add-on",
  forenseHeadline: "Tu equipo forense fiscal, siempre listo",
  forenseLine: "Equipo Forense es un add-on de Planes: cada mes prepara tu paquete fiscal del período con tus libros reales — entregas auto-llenas y actualizadas, sin que nadie las escriba. El aviso de vencimientos es gratis.",
  forenseWhat: "¿Qué es el Equipo Forense?",
  forenseCta: "Activar",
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
  forenseModeTitle: "Modo forense",
  forenseModeCurrent: "Modo actual",
  forenseModeConfigure: "Configurar modo",
  forenseModeSave: "Guardar modo",
  forenseMode_off: "Apagado",
  forenseMode_conservative: "Conservador",
  forenseMode_aggressive: "Agresivo",
  forenseConsent1: "Entiendo que el Equipo Forense prepara, analiza y documenta, pero NO radica ni firma declaraciones — eso lo hace mi CPA o profesional autorizado.",
  forenseConsent2: "Autorizo el análisis forense de mis libros contables para detectar deducciones no tomadas y sobrepagos.",
  forenseConsent3: "Entiendo que toda recomendación requiere revisión profesional antes de ejecutarse y no sustituye asesoría fiscal.",
  forenseComplianceTag: "Aviso de cumplimiento · Gratis",
  forenseDue: "Vence",
  forenseEstimate: "Estimado de obligaciones del mes",
  forenseFormsTitle: "Planillas que aplican a tu negocio",
  forenseFormsHint: "Según tu jurisdicción; se afinan con tus fuentes conectadas.",
  forenseLegalFirst: "Legal-first",
  forenseTabResumen: "Resumen",
  forenseTabPaquetes: "Paquetes",
  forenseTabModo: "Modo",
  forenseTabFuentes: "Fuentes",
  forenseTabDeducciones: "Deducciones",
  forenseTabCompartir: "Compartir",
  forenseEstadoTitle: "Estado del mes (informativo, sin dar acceso)",
  forenseEstadoBody: "El Optimizer aún no ha corrido este período. Cuando se active, aquí verás qué paquete generó, cuántas deducciones detectó y la próxima corrida — sin revelar el paquete hasta que pagues el mes.",
  forenseSoon: "Próximamente",
  forenseModoLocked: "Disponible con el add-on activo.",
};
