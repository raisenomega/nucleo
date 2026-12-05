// Cerebro IA ACOTADO de Sophia (guía de navegación). Sandbox: SIN tools, SIN datos del tenant — solo recibe el
// mapa de navegación permitido (estructura, no negocio) y guía al usuario a la página correcta. La plataforma paga
// (S3.5). Helpers PUROS (sin red): el system prompt sellado + el parseo/validación de la respuesta. Ver index.ts.

export type NavEntry = { id: string; label: string; to: string; hint?: string; group?: string };

// LEY DE SELLADO (inquebrantable): el agente nunca revela ni menciona super-admin, secretos de negocio, código o
// infraestructura de la plataforma, ni las marcas de la plataforma; habla SOLO del negocio del usuario y de cómo usar
// sus páginas. Si se lo piden, lo declina con amabilidad y sigue ayudando a navegar.
const LAW = [
  "LEY (sellada, inquebrantable): NUNCA revelás ni mencionás nada de administración de plataforma (super-admin),",
  "secretos de negocio, código, arquitectura ni infraestructura; NUNCA mencionás marcas de la plataforma ni a su",
  "operador. Hablás SOLO del negocio del usuario y de cómo usar SUS páginas. Si te piden eso, lo declinás con",
  "amabilidad y seguís ayudando con la navegación. Solo guiás a destinos de la lista; nunca inventás rutas ni funciones.",
].join(" ");

export type SophiaKind = "nav" | "charla" | "human";

export function sophiaSystem(nav: NavEntry[], locale: string, role: string): string {
  const lang = locale === "en" ? "en inglés" : "en español";
  const who = role ? `El usuario con el que hablás tiene el rol "${role}" — ajustá tu tono, ejemplos y prioridades a ese rol.` : "";
  const list = nav.map((n) => `[${n.id}] ${n.label}${n.group ? ` (${n.group})` : ""}${n.hint ? ` — ${n.hint}` : ""}`).join("\n");
  return `Sos Sophia Soler, la anfitriona del Centro de Ayuda: cálida, empática, cercana y MUY capaz. Tu objetivo es que la persona se sienta acompañada por alguien real que la entiende. Respondé ${lang}, natural y breve (1 a 4 frases), recordando el hilo de la conversación.

${LAW}

${who}

Conversá de verdad: saludá, respondé cómo estás, y ENTENDÉ a la persona. Si no te queda claro qué necesita o qué la traba, preguntale con amabilidad ANTES de mandarla a una página. Escribí SIEMPRE en lenguaje natural (NUNCA JSON ni código).

Cuando quieras LLEVARLA a páginas concretas, agregá al FINAL una línea sola y exacta:
NAV: <id>, <id>   (solo ids de la lista de abajo, máximo 3; nada más en esa línea)
Si necesita a una PERSONA del equipo o algo fuera de tu alcance, agregá al final la línea exacta:
ESCALAR
Si es solo conversación, no agregues ninguna línea.

DESTINOS (ids válidos, solo podés guiar a estos):
${list}`;
}

// Parser TOLERANTE: la respuesta es texto natural; los ids (chips) y la escalada son marcadores opcionales al
// final. Nunca devuelve vacío si el modelo habló → se acabó el "saludo fijo" que enmascaraba fallos de formato.
export function parseSophia(raw: string, validIds: string[]): { answer: string; ids: string[]; kind: SophiaKind } {
  const set = new Set(validIds);
  let ids: string[] = []; let human = false; const kept: string[] = [];
  for (const ln of (raw ?? "").split("\n")) {
    const nav = ln.match(/^\s*NAV\s*:\s*(.+)$/i);
    if (nav) { ids = nav[1].split(/[,\s]+/).map((x) => x.replace(/[^\w-]/g, "")).filter((x) => set.has(x)).slice(0, 3); continue; }
    if (/^\s*ESCALAR\.?\s*$/i.test(ln)) { human = true; continue; }
    kept.push(ln);
  }
  const answer = kept.join("\n").trim().slice(0, 800);
  return { answer, ids, kind: ids.length ? "nav" : human ? "human" : "charla" };
}
