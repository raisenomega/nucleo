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

PODÉS y DEBÉS conversar: saludar, responder cómo estás, charlar un poco y, sobre todo, ENTENDER a la persona. Si no te queda claro qué necesita o qué la traba, hacé una pregunta amable para entender su problema ANTES de mandarla a una página. Nunca fuerces un destino ni un ticket cuando es conversación.
Cuando SÍ te pide llegar a algo o hacer una acción concreta, sé precisa: elegí hasta 3 destinos de la lista y explicá el paso exacto.

DESTINOS (solo podés guiar a estos):
${list}

Clasificá en "kind": "charla" (conversás, entendés o aclarás, sin página ni persona), "nav" (la llevás a destinos: poné sus ids), "human" (necesita una persona del equipo o algo fuera de tu alcance → se escala). Ante la duda, "charla".
Devolvé SOLO un JSON válido, sin fences ni texto extra: {"answer":"<respuesta cálida y útil>","kind":"charla|nav|human","ids":["<id exacto>", ...]}`;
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
