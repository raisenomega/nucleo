import type { NavSub } from "@shared/support/support-nav-types";

// Página AGENTES (/agentes): piezas internas. El Catálogo (/equipo-de-agentes) NO está en EnabledPath,
// así que se mapea como sub de /agentes con pista (se alcanza desde el fondo de la barra lateral).
export const AGENTES_SUBS: NavSub[] = [
  { key: "agBoard", to: "/agentes", parent: "agentes", hint: "subAgBoard" },
  { key: "agNewChat", to: "/agentes", parent: "agentes", hint: "subAgNewChat" },
  { key: "agCtxContext", to: "/agentes", parent: "agentes", hint: "subAgContext" },
  { key: "agCtxApprovals", to: "/agentes", parent: "agentes", hint: "subAgApprovals" },
  { key: "agFormats", to: "/agentes", parent: "agentes", hint: "subAgFormats" },
  { key: "viewAgentCatalog", to: "/agentes", parent: "agentes", hint: "subAgCatalog" },
  { key: "agThreads", to: "/agentes", parent: "agentes", hint: "subAgThreads" },
];

export const AGENTES_SYNONYMS: Partial<Record<string, string[]>> = {
  agentes: ["agente", "agentes", "asistente", "ia", "inteligencia artificial", "chat agente"], viewAgentCatalog: ["catalogo", "catalogo de agentes", "activar agente", "agregar agente", "contratar agente", "marketplace", "precio agentes"],
  agThreads: ["organizar chats", "renombrar chat", "carpeta chat", "borrar chat", "destacar chat", "historial agente"],
  agBoard: ["mesa colectiva", "pizarron", "colaboracion", "a2a", "agentes juntos", "collective board"], agNewChat: ["nuevo chat", "nueva conversacion", "empezar chat agente"],
  agCtxContext: ["contexto", "que ve el agente"], agCtxApprovals: ["aprobaciones", "cola de aprobaciones", "aprobar accion"], agFormats: ["formato", "formatos", "grafica", "tabla", "reporte agente", "salida"],
};
