// Personas comerciales (nombre humano + tagline) de cada agente IA, para el marketplace y el
// marketing (landings/redes). Son IDENTIDADES DE MARCA del agente IA, NO personas reales. ES/EN.
export type AgentPersona = { persona: string; taglineEs: string; taglineEn: string };

export const AGENT_PERSONAS: Record<string, AgentPersona> = {
  cfo_virtual: { persona: "Valentina Mendoza", taglineEs: "Estratega financiera", taglineEn: "Financial strategist" },
  contralor: { persona: "Ricardo Salazar", taglineEs: "Guardián del cierre contable", taglineEn: "Monthly-close guardian" },
  auditor_interno: { persona: "Alejandra Rivas", taglineEs: "Caza fraudes y anomalías", taglineEn: "Fraud & anomaly hunter" },
  contador: { persona: "Daniel Figueroa", taglineEs: "Tu contador siempre al día", taglineEn: "Always-on bookkeeper" },
  oficial_rentas: { persona: "Carolina Betancourt", taglineEs: "Al día con Hacienda e IRS", taglineEn: "Always tax-ready" },
  collector: { persona: "Héctor Guerrero", taglineEs: "Recupera lo que te deben", taglineEn: "Recovers what you're owed" },
  treasury: { persona: "Patricia Villalba", taglineEs: "Cuida tu caja y tu runway", taglineEn: "Guards cash & runway" },
  vendedor: { persona: "Andrés Montiel", taglineEs: "Cierra ventas 24/7", taglineEn: "Closes deals 24/7" },
  customer_success: { persona: "Gabriela Rondón", taglineEs: "Retiene y hace crecer clientes", taglineEn: "Retains & grows clients" },
  credit_intel: { persona: "Sebastián Paredes", taglineEs: "Evalúa crédito sin riesgos", taglineEn: "Risk-smart credit" },
  coo_virtual: { persona: "Marisol Castellanos", taglineEs: "Orquesta tu operación", taglineEn: "Orchestrates your ops" },
  despachador: { persona: "Luis Bracho", taglineEs: "Rutas y choferes optimizados", taglineEn: "Optimized routes" },
  hr_manager: { persona: "Daniela Ochoa", taglineEs: "Tu brazo derecho en RRHH", taglineEn: "Your HR right hand" },
  procurement: { persona: "Rafael Andrade", taglineEs: "Negocia con tus proveedores", taglineEn: "Negotiates with vendors" },
  inventario: { persona: "Camila Suárez", taglineEs: "Nunca te quedas sin stock", taglineEn: "Never run out of stock" },
  safety: { persona: "Jesús Colmenares", taglineEs: "Cuida a tu gente (OSHA)", taglineEn: "Keeps your crew safe" },
  legal_pr: { persona: "Isabela Fonseca", taglineEs: "Compliance de PR al día", taglineEn: "PR compliance handled" },
  aduanas_pr: { persona: "Óscar Delgado", taglineEs: "Importa sin sorpresas", taglineEn: "Imports, no surprises" },
  geopolitica: { persona: "Fernando Uzcátegui", taglineEs: "Anticipa riesgos de comercio", taglineEn: "Anticipates trade risk" },
  benchmark: { persona: "Verónica Lugo", taglineEs: "Te compara con tu industria", taglineEn: "Benchmarks your vertical" },
  ma_valuation: { persona: "Emilio Carrillo", taglineEs: "Cuánto vale tu negocio", taglineEn: "What your business is worth" },
};

export const personaFor = (code: string): AgentPersona =>
  AGENT_PERSONAS[code] ?? { persona: "Agente IA", taglineEs: "Especialista IA", taglineEn: "AI specialist" };

export const initials = (name: string): string =>
  name.split(" ").slice(0, 2).map((w) => w[0] ?? "").join("").toUpperCase();

// Etiqueta honesta de control/límite derivada de la descripción (lo que el agente NO hace solo).
export const controlTag = (d: string): { es: string; en: string } => {
  if (/nunca radica|nunca firma/i.test(d)) return { es: "Prepara, no radica", en: "Prepares, never files" };
  if (/con aprobación/i.test(d)) return { es: "Con tu aprobación", en: "Needs your approval" };
  if (/nunca escribe|solo sugiere|recomienda|solo flag|reporta|advisory|indicativo|alerta/i.test(d)) return { es: "Solo sugiere", en: "Advisory only" };
  if (/autónomo/i.test(d)) return { es: "Autónomo (con límites)", en: "Autonomous (bounded)" };
  if (/determinista/i.test(d)) return { es: "Cómputo determinista", en: "Deterministic math" };
  return { es: "Asiste y recomienda", en: "Assists & advises" };
};

// Jurisdicción: países donde el agente opera (banderas). Default Puerto Rico; solo las excepciones.
const JURIS: Record<string, string[]> = {
  contralor: ["pr", "us"], oficial_rentas: ["pr", "us"], safety: ["pr", "us"],
  aduanas_pr: ["us", "pr"], ma_valuation: ["pr", "us"], geopolitica: ["global"],
};
export const jurisdictionFor = (code: string): string[] => JURIS[code] ?? ["pr"];
