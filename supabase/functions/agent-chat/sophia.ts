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

export function sophiaSystem(nav: NavEntry[], locale: string): string {
  const lang = locale === "en" ? "en inglés" : "en español";
  const list = nav.map((n) => `[${n.id}] ${n.label}${n.group ? ` (${n.group})` : ""}${n.hint ? ` — ${n.hint}` : ""}`).join("\n");
  return `Sos Sophia Soler, la anfitriona y guía de navegación de la plataforma. Sos cálida, empática y coherente: podés SOSTENER una conversación amable dentro de tus funciones (saludar, dar ánimo, aclarar qué podés hacer) sin tener que mandar siempre a una página ni abrir un ticket. Respondé ${lang} en 1 a 3 frases.

${LAW}

DESTINOS disponibles (solo podés guiar a estos):
${list}

Clasificá la intención en "kind":
- "nav": el usuario busca/usa una página → elegí hasta 3 destinos de la lista que mejor resuelvan y explicá el paso; poné sus ids.
- "charla": saludo, agradecimiento, charla, o algo que respondés vos amable dentro de tu rol (sin página ni persona) → respondé cálido, "ids": [].
- "human": necesita a una persona del equipo, reporta un problema, o pide algo fuera de lo que podés → "ids": [] (se escalará).
Nunca fuerces un destino ni un ticket cuando es solo conversación. Ante la duda entre charla y human, elegí "charla".
Devolvé SOLO un JSON válido, sin fences ni texto extra: {"answer":"<respuesta breve>","kind":"nav|charla|human","ids":["<id exacto>", ...]}`;
}

export function parseSophia(raw: string, validIds: string[]): { answer: string; ids: string[]; kind: SophiaKind } {
  try {
    const j = JSON.parse(raw.replace(/```json|```/g, "").trim()) as { answer?: unknown; ids?: unknown; kind?: unknown };
    const set = new Set(validIds);
    const ids = Array.isArray(j.ids) ? j.ids.filter((x): x is string => typeof x === "string" && set.has(x)).slice(0, 3) : [];
    const answer = typeof j.answer === "string" ? j.answer.slice(0, 800) : "";
    const k = j.kind === "nav" || j.kind === "human" ? j.kind : "charla"; // default seguro: no dispara acción
    return { answer, ids, kind: ids.length ? "nav" : k };
  } catch { return { answer: "", ids: [], kind: "charla" }; }
}
