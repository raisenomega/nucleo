import type { PilarKey } from "./pilar.types";

// Metadatos de cada pilar: nombre, cadencia (izquierda del triángulo) y la pregunta que responde (derecha). Bilingüe.
export type PMeta = { label: string; cadence: string; question: string };

const ES: Record<PilarKey, PMeta> = {
  valores: { label: "Valores", cadence: "Siempre", question: "¿Qué deberías ser/hacer?" },
  proposito: { label: "Propósito", cadence: "Duración dir.", question: "¿Por qué existes?" },
  objetivos: { label: "Objetivos", cadence: "3–5 años", question: "¿Dónde quieres llegar?" },
  meta: { label: "Meta", cadence: "Anual", question: "¿Qué lograrás este año?" },
  pasos: { label: "Pasos de Acción", cadence: "Trimestral", question: "¿Cómo lo harás?" },
  itinerario: { label: "Itinerario", cadence: "Semanal", question: "¿Cuándo, en qué ritmo?" },
  rendicion: { label: "Rendición de cuentas", cadence: "Diario", question: "¿Quién responde?" },
};

const EN: Record<PilarKey, PMeta> = {
  valores: { label: "Values", cadence: "Always", question: "What should you be/do?" },
  proposito: { label: "Purpose", cadence: "Ongoing", question: "Why do you exist?" },
  objetivos: { label: "Targets", cadence: "3–5 years", question: "Where do you want to go?" },
  meta: { label: "Goal", cadence: "Annual", question: "What will you achieve this year?" },
  pasos: { label: "Action Steps", cadence: "Quarterly", question: "How will you do it?" },
  itinerario: { label: "Itinerary", cadence: "Weekly", question: "When, at what rhythm?" },
  rendicion: { label: "Accountability", cadence: "Daily", question: "Who answers for it?" },
};

export const pilarMeta = (en: boolean): Record<PilarKey, PMeta> => (en ? EN : ES);
