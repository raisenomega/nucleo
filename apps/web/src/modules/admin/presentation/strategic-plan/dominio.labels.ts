// Etiquetas UI (ES/EN) de la hoja VARIABLES DE DOMINIO. El contenido largo (citas, casos, veredictos) → dominio.content.
const ES = {
  chip: "Variables de Dominio", sheetTitle: "El Triángulo Estratégico",
  sheetTag: "Dónde vas a GANAR · elige una, no lo tengas todo",
  write: "Escribir", save: "Guardar", saved: "Guardado", editTitle: "Escribir el plan · Dominio",
  precio: "Precio", calidad: "Calidad", servicio: "Servicio",
  precioDisc: "Excelencia Operativa", calidadDisc: "Liderazgo de Producto", servicioDisc: "Intimidad con el Cliente",
  dominar: "Dominar", mantener: "Mantener", sacrificar: "Sacrificar", sin: "Sin elegir",
  assignTitle: "Asigna cada variable", assignHint: "Toca Dominar / Mantener / Sacrificar en cada una",
  qTitle: "Las 4 preguntas", reflexTitle: "Reflexión final",
  qMejor: "¿En dónde eres el MEJOR?", qBueno: "¿En dónde eres bueno (suficiente)?",
  qSacrificar: "¿Cuál estás dispuesto a sacrificar?", qDefine: "¿Qué esquina DEFINE tu negocio?",
  puntaje: "Puntaje", tipoNegocio: "Tu tipo de negocio", regla: "La regla", adviceTitle: "Tu rumbo desde hoy",
  aprendi: "¿Qué aprendí?", aprendiHint: "Lo que de verdad importa",
  enfoque: "¿Cuál será mi enfoque?", enfoqueHint: "En qué se van a concentrar desde hoy",
  quotesTitle: "Lo dicen los que saben", casesTitle: "La historia lo demuestra",
  casesWin: "Dominaron una esquina", casesLose: "Se atraparon en el medio", empty: "—",
};

const EN: typeof ES = {
  chip: "Domain Variables", sheetTitle: "The Strategic Triangle",
  sheetTag: "Where you will WIN · pick one, don't have it all",
  write: "Write", save: "Save", saved: "Saved", editTitle: "Write the plan · Domain",
  precio: "Price", calidad: "Quality", servicio: "Service",
  precioDisc: "Operational Excellence", calidadDisc: "Product Leadership", servicioDisc: "Customer Intimacy",
  dominar: "Dominate", mantener: "Maintain", sacrificar: "Sacrifice", sin: "Not set",
  assignTitle: "Assign each variable", assignHint: "Tap Dominate / Maintain / Sacrifice on each",
  qTitle: "The 4 questions", reflexTitle: "Final reflection",
  qMejor: "Where are you the BEST?", qBueno: "Where are you good (good enough)?",
  qSacrificar: "Which one are you willing to sacrifice?", qDefine: "Which corner DEFINES your business?",
  puntaje: "Score", tipoNegocio: "Your business type", regla: "The rule", adviceTitle: "Your course from today",
  aprendi: "What did I learn?", aprendiHint: "What truly matters",
  enfoque: "What will my focus be?", enfoqueHint: "What you will concentrate on from today",
  quotesTitle: "The ones who know say it", casesTitle: "History proves it",
  casesWin: "Dominated one corner", casesLose: "Got stuck in the middle", empty: "—",
};

export type DomLabels = typeof ES;
export const domLabels = (en: boolean): DomLabels => (en ? EN : ES);
