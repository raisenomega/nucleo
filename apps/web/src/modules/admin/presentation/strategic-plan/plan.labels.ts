// Etiquetas estáticas del marco OPSP (bilingües). Son estructura del framework, no contenido del tenant,
// por eso viven aquí y no en el i18n global. Se eligen por locale. ES y EN comparten exactamente las claves.

const ES = {
  destinoCeo: "Destino · CEO", pilares: "Pilares", equipo: "Equipo", proceso: "Proceso", dominio: "Variables de Dominio", write: "Escribir", save: "Guardar", saved: "Guardado",
  soon: "Próximamente", productivity: "Factores de Productividad",
  reputation: "Factores para la Reputación", empleados: "Empleados", clientes: "Clientes", accionistas: "Accionistas",
  valores: "Valores / Creencias", valoresHint: "Debo / no Debo", proposito: "Propósito", propositoHint: "Para qué",
  objetivos: "Objetivos (3–5 años)", objetivosHint: "Dónde", metas: "Metas (1 año)", metasHint: "Qué", territorio: "Territorio",
  acciones: "Acciones", accionesHint: "Para vivir los Valores, Propósito y BHAG",
  impulsos: "Impulsos Clave / Capacidades", iniciativas: "Iniciativas Clave",
  utilidadPorX: "Utilidad Por X", bhag: "BHAG", bhagHint: "Meta grande, audaz y ambiciosa (10–25 años)",
  promesaIndicador: "Indicador de la Promesa de Marca", promesas: "Promesas de Marca",
  criticoEquipo: "#Crítico · Equipo o B/S", criticoProcesos: "#Crítico · Procesos o F", semaforoHint: "Entre verde y rojo",
  fortalezas: "Fortalezas / Competencias Propias", debilidades: "Debilidades",
  tagline: "Mentalidad · Liderazgo · Crecimiento",
  govLegend: "Esto no es un ejercicio: lo que llenes aquí se vuelve la fuente de verdad que rige toda la app — cada agente de IA y cada persona de tu equipo decide y actúa alineado a este plan. Llénalo con honestidad y tu organización entera rema hacia un mismo destino: foco, decisiones coherentes y crecimiento real. A medias, cada quien improvisa su propio rumbo.",
  editTitle: "Escribir el plan · Equipo", empty: "—",
  addRow: "Añadir fila", severity: "Color de severidad", removeRow: "Quitar fila",
  semaforoTip: "haz clic en el círculo para cambiar el color",
  watchVideo: "Ver video", videoTitle: "Video de referencia · Destino CEO",
  videoHint: "Video guía que te ayudará a llenar y completar todas las sesiones.",
  videoMinimize: "Minimizar", videoExpand: "Ampliar", videoClose: "Cerrar video",
  govTag: "Ley", govTitle: "Esto es ley", close: "Cerrar",
  noAccess: "No tienes acceso a ninguna sesión de este plan. Pídele al CEO que te otorgue una.",
};

const EN: typeof ES = {
  destinoCeo: "Destiny · CEO", pilares: "Pillars", equipo: "Team", proceso: "Process", dominio: "Domain Variables", write: "Write", save: "Save", saved: "Saved",
  soon: "Coming soon", productivity: "Productivity Factors",
  reputation: "Reputation Factors", empleados: "Employees", clientes: "Customers", accionistas: "Shareholders",
  valores: "Values / Beliefs", valoresHint: "Should / should not", proposito: "Purpose", propositoHint: "Why",
  objetivos: "Targets (3–5 yrs)", objetivosHint: "Where", metas: "Goals (1 yr)", metasHint: "What", territorio: "Territory",
  acciones: "Actions", accionesHint: "To live the Values, Purpose and BHAG",
  impulsos: "Key Thrusts / Capabilities", iniciativas: "Key Initiatives",
  utilidadPorX: "Profit per X", bhag: "BHAG", bhagHint: "Big, hairy, audacious goal (10–25 yrs)",
  promesaIndicador: "Brand Promise KPI", promesas: "Brand Promises",
  criticoEquipo: "#Critical · Team or B/S", criticoProcesos: "#Critical · Process or F", semaforoHint: "Green to red",
  fortalezas: "Strengths / Core Competencies", debilidades: "Weaknesses",
  tagline: "Mindset · Leadership · Growth",
  govLegend: "This is not an exercise: what you fill here becomes the source of truth that governs the whole app — every AI agent and every person on your team decides and acts aligned to this plan. Fill it honestly and your entire organization rows toward one destination: focus, coherent decisions and real growth. Half-done, everyone improvises their own course.",
  editTitle: "Write the plan · Team", empty: "—",
  addRow: "Add row", severity: "Severity color", removeRow: "Remove row",
  semaforoTip: "click the circle to change the color",
  watchVideo: "Watch video", videoTitle: "Reference video · CEO Destiny",
  videoHint: "Guide video to help you fill in and complete every session.",
  videoMinimize: "Minimize", videoExpand: "Expand", videoClose: "Close video",
  govTag: "Law", govTitle: "This is law", close: "Close",
  noAccess: "You don't have access to any session of this plan. Ask the CEO to grant you one.",
};

export type PlanLabels = typeof ES;
export const planLabels = (en: boolean): PlanLabels => (en ? EN : ES);
