import type { BlockKey } from "./destino.types";

export type FieldDef = { key: string; block: BlockKey; label: string; guide: string; opsp: string };

// Inputs del Llenado por bloque (bilingüe). Cada uno muestra su guía y a qué campo de la OPSP alimenta.
// De momento Bloque 1 (4 inputs); los bloques 2–5 se añaden en las fases siguientes.
const ES: FieldDef[] = [
  { key: "1.1", block: "b1", label: "Mi plan de vida en una frase", guide: "Cómo se ve tu día ideal en 3 años: tiempo, dinero, rol, libertad. En presente y en positivo.", opsp: "Base personal" },
  { key: "1.2", block: "b1", label: "A dónde quiero llegar", guide: "El destino personal, no el del negocio.", opsp: "Objetivos 3–5 años" },
  { key: "1.3", block: "b1", label: "El porqué del negocio (propósito)", guide: "¿Para qué existe tu empresa más allá de ganar dinero? Una oración.", opsp: "Propósito (Para qué)" },
  { key: "1.4", block: "b1", label: "Mis valores / creencias (Debo / No debo)", guide: "3–5 líneas rojas que nunca cruzas, pase lo que pase.", opsp: "Valores / Creencias" },
];

const EN: FieldDef[] = [
  { key: "1.1", block: "b1", label: "My life plan in one sentence", guide: "What your ideal day looks like in 3 years: time, money, role, freedom. In the present and positive.", opsp: "Personal base" },
  { key: "1.2", block: "b1", label: "Where I want to arrive", guide: "The personal destination, not the business one.", opsp: "Targets 3–5 yrs" },
  { key: "1.3", block: "b1", label: "The why of the business (purpose)", guide: "Why does your company exist beyond making money? One sentence.", opsp: "Purpose (Why)" },
  { key: "1.4", block: "b1", label: "My values / beliefs (Should / should not)", guide: "3–5 red lines you never cross, no matter what.", opsp: "Values / Beliefs" },
];

export const destinoFields = (en: boolean): FieldDef[] => (en ? EN : ES);
