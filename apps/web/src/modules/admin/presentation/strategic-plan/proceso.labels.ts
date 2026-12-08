// Etiquetas estáticas de la hoja PROCESO (bilingües). Estructura del framework OPSP, no contenido del tenant.

const ES = {
  productivity: "Factores de Productividad",
  producirComprar: "Producir / Comprar", vender: "Vender", contabilidad: "Contabilidad y Control",
  accionesTrim: "Acciones (Trim)", accionesTrimHint: "Cómo", rocas: "Prioridades – Rocas", quien: "Quién",
  lemaTitle: "Lema", lemaHint: "Trimestral / Anual", fechaLimite: "Fecha límite",
  objetivoMedible: "Objetivo medible / #crítico", lema: "Escribe el Lema", disenoMarcador: "Diseño del Marcador", disenoHint: "Describe y/o esboza tu diseño",
  rendicion: "Tu Rendición de Cuentas", rendicionHint: "Quién / Cuándo", indicadores: "Tus Indicadores Clave", meta: "Meta",
  prioridadesTrim: "Tus Prioridades Trimestrales", plazo: "Plazo",
  critico: "#Crítico", celebRecomp: "Celebración y Recompensa", celebracion: "Celebración", recompensa: "Recompensa", tendencias: "Tendencias",
  cuellos: "Cuellos de botella", cuellosHint: "Qué frena la productividad hoy",
  addRow: "Añadir fila", removeRow: "Quitar fila", severity: "Color de severidad",
  semaforoTip: "haz clic en el círculo para cambiar el color", semaforoHint: "entre verde y rojo",
  editTitle: "Escribir el plan · Proceso", empty: "—", write: "Escribir", save: "Guardar", saved: "Guardado",
};

const EN: typeof ES = {
  productivity: "Productivity Factors",
  producirComprar: "Make / Buy", vender: "Sell", contabilidad: "Accounting & Control",
  accionesTrim: "Actions (Qtr)", accionesTrimHint: "How", rocas: "Priorities – Rocks", quien: "Who",
  lemaTitle: "Theme", lemaHint: "Quarterly / Annual", fechaLimite: "Deadline",
  objetivoMedible: "Measurable target / #critical", lema: "Write the Theme", disenoMarcador: "Scoreboard Design", disenoHint: "Describe and/or sketch your design",
  rendicion: "Your Accountability", rendicionHint: "Who / When", indicadores: "Your Key KPIs", meta: "Target",
  prioridadesTrim: "Your Quarterly Priorities", plazo: "Due",
  critico: "#Critical", celebRecomp: "Celebration & Reward", celebracion: "Celebration", recompensa: "Reward", tendencias: "Trends",
  cuellos: "Bottlenecks", cuellosHint: "What slows productivity today",
  addRow: "Add row", removeRow: "Remove row", severity: "Severity color",
  semaforoTip: "click the circle to change the color", semaforoHint: "green to red",
  editTitle: "Write the plan · Process", empty: "—", write: "Write", save: "Save", saved: "Saved",
};

export type ProcLabels = typeof ES;
export const procLabels = (en: boolean): ProcLabels => (en ? EN : ES);
