import type { BlockKey } from "./destino.types";

export type FieldDef = { key: string; block: BlockKey; label: string; guide: string; opsp: string };

// Inputs del Llenado por bloque (bilingüe). Cada uno muestra su guía y a qué campo de la OPSP alimenta.
// De momento Bloque 1 (4 inputs); los bloques 2–5 se añaden en las fases siguientes.
const ES: FieldDef[] = [
  { key: "1.1", block: "b1", label: "Mi plan de vida en una frase", guide: "Cómo se ve tu día ideal en 3 años: tiempo, dinero, rol, libertad. En presente y en positivo.", opsp: "Base personal" },
  { key: "1.2", block: "b1", label: "A dónde quiero llegar", guide: "El destino personal, no el del negocio.", opsp: "Objetivos 3–5 años" },
  { key: "1.3", block: "b1", label: "El porqué del negocio (propósito)", guide: "¿Para qué existe tu empresa más allá de ganar dinero? Una oración.", opsp: "Propósito (Para qué)" },
  { key: "1.4", block: "b1", label: "Mis valores / creencias (Debo / No debo)", guide: "3–5 líneas rojas que nunca cruzas, pase lo que pase.", opsp: "Valores / Creencias" },
  { key: "2.1", block: "b2", label: "Círculo 1 — Mi propósito / pasión", guide: "¿Qué harías aunque no te pagaran?", opsp: "Propósito · Valores" },
  { key: "2.2", block: "b2", label: "Círculo 2 — En qué puedo ser el mejor", guide: "Y en qué NO (sé honesto).", opsp: "Impulsos Clave / Capacidades" },
  { key: "2.3", block: "b2", label: "Círculo 3 — Mi motor económico", guide: "El denominador: ganancia por X.", opsp: "Utilidad Por X" },
  { key: "2.4", block: "b2", label: "Mi Erizo (la intersección, 1 frase)", guide: "Dónde se cruzan los tres. Esta frase manda.", opsp: "Propósito · Promesas de Marca" },
];

const EN: FieldDef[] = [
  { key: "1.1", block: "b1", label: "My life plan in one sentence", guide: "What your ideal day looks like in 3 years: time, money, role, freedom. In the present and positive.", opsp: "Personal base" },
  { key: "1.2", block: "b1", label: "Where I want to arrive", guide: "The personal destination, not the business one.", opsp: "Targets 3–5 yrs" },
  { key: "1.3", block: "b1", label: "The why of the business (purpose)", guide: "Why does your company exist beyond making money? One sentence.", opsp: "Purpose (Why)" },
  { key: "1.4", block: "b1", label: "My values / beliefs (Should / should not)", guide: "3–5 red lines you never cross, no matter what.", opsp: "Values / Beliefs" },
  { key: "2.1", block: "b2", label: "Circle 1 — My purpose / passion", guide: "What would you do even if unpaid?", opsp: "Purpose · Values" },
  { key: "2.2", block: "b2", label: "Circle 2 — What I can be the best at", guide: "And what NOT (be honest).", opsp: "Key Thrusts / Capabilities" },
  { key: "2.3", block: "b2", label: "Circle 3 — My economic engine", guide: "The denominator: profit per X.", opsp: "Profit per X" },
  { key: "2.4", block: "b2", label: "My Hedgehog (the intersection, 1 sentence)", guide: "Where the three cross. This sentence rules.", opsp: "Purpose · Brand Promises" },
];

export const destinoFields = (en: boolean): FieldDef[] => (en ? EN : ES);
