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
  { key: "3.1", block: "b3", label: "Mi BHAG (10–25 años)", guide: "Una meta que te haga tragar saliva. Clara y con línea de meta.", opsp: "BHAG" },
  { key: "3.2", block: "b3", label: "Objetivos 3–5 años (territorio)", guide: "Dónde vas a jugar y ganar.", opsp: "Objetivos 3–5 años" },
  { key: "3.3", block: "b3", label: "Metas de 1 año", guide: "Lo medible de este año.", opsp: "Metas (1 año)" },
  { key: "4.1", block: "b4", label: "Estrategia — ¿cómo gano en el mercado?", guide: "Tu plan para crecer 2X el ritmo de la industria.", opsp: "Iniciativas · Promesas de Marca" },
  { key: "4.2", block: "b4", label: "Gente — ¿quiénes van en el camión?", guide: "Asientos clave y quién falta o sobra.", opsp: "Equipo · Rendición de cuentas" },
  { key: "4.3", block: "b4", label: "Ejecución — mis 3–5 Rocas del trimestre", guide: "Prioridades con dueño.", opsp: "Prioridades – Rocas" },
  { key: "4.4", block: "b4", label: "Ejecución — mis KPIs numéricos", guide: "3 números que miras cada semana.", opsp: "Indicadores Clave" },
  { key: "4.5", block: "b4", label: "Ritmo de juntas", guide: "Qué junta, cada cuánto, con qué objetivo.", opsp: "Rendición de cuentas (Quién/Cuándo)" },
  { key: "4.6", block: "b4", label: "Efectivo — mi margen meta", guide: "A dónde tiene que llegar el margen.", opsp: "#Crítico · Metas" },
  { key: "5.1", block: "b5", label: "Organigrama al que voy", guide: "Los asientos que necesita el negocio dentro de 3 años.", opsp: "Equipo · Capacidades" },
  { key: "5.2", block: "b5", label: "Próximas 2–3 contrataciones clave", guide: "Qué asiento y para cuándo.", opsp: "Acciones · Rendición de cuentas" },
  { key: "5.3", block: "b5", label: "Mi lógica de precios", guide: "Cómo fijo precio y por qué protege el margen.", opsp: "Utilidad Por X · #Crítico" },
  { key: "5.4", block: "b5", label: "Mi mentalidad de aprendiz", guide: "Qué vas a estudiar o mentorías este año.", opsp: "Acciones (vivir el propósito)" },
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
  { key: "3.1", block: "b3", label: "My BHAG (10–25 yrs)", guide: "A goal that makes you gulp. Clear, with a finish line.", opsp: "BHAG" },
  { key: "3.2", block: "b3", label: "3–5-year targets (territory)", guide: "Where you'll play and win.", opsp: "Targets 3–5 yrs" },
  { key: "3.3", block: "b3", label: "1-year goals", guide: "The measurable part of this year.", opsp: "Goals (1 yr)" },
  { key: "4.1", block: "b4", label: "Strategy — how do I win the market?", guide: "Your plan to grow 2X the industry's pace.", opsp: "Initiatives · Brand Promises" },
  { key: "4.2", block: "b4", label: "People — who's on the bus?", guide: "Key seats and who's missing or surplus.", opsp: "Team · Accountability" },
  { key: "4.3", block: "b4", label: "Execution — my 3–5 quarterly Rocks", guide: "Priorities with an owner.", opsp: "Priorities – Rocks" },
  { key: "4.4", block: "b4", label: "Execution — my numeric KPIs", guide: "3 numbers you watch weekly.", opsp: "Key Indicators" },
  { key: "4.5", block: "b4", label: "Meeting rhythm", guide: "Which meeting, how often, with what goal.", opsp: "Accountability (Who/When)" },
  { key: "4.6", block: "b4", label: "Cash — my target margin", guide: "Where margin has to land.", opsp: "#Critical · Goals" },
  { key: "5.1", block: "b5", label: "The org chart I'm heading to", guide: "The seats the business needs within 3 years.", opsp: "Team · Capabilities" },
  { key: "5.2", block: "b5", label: "Next 2–3 key hires", guide: "Which seat and by when.", opsp: "Actions · Accountability" },
  { key: "5.3", block: "b5", label: "My pricing logic", guide: "How I set price and why it protects margin.", opsp: "Profit per X · #Critical" },
  { key: "5.4", block: "b5", label: "My learner's mindset", guide: "What you'll study or mentorships this year.", opsp: "Actions (live the purpose)" },
];

export const destinoFields = (en: boolean): FieldDef[] => (en ? EN : ES);
