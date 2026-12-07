// Etiquetas UI (ES/EN) de la hoja PILARES. El contenido largo (veredictos, casos) → pilar.content / pilar.cases.
const ES = {
  chip: "Pilares", sheetTitle: "Los 7 Pilares", sheetTag: "La pirámide que alinea TODO · de los Valores a la Rendición",
  write: "Escribir", save: "Guardar", saved: "Guardado", editTitle: "Escribir el plan · Pilares",
  coherente: "Coherente", mejorar: "A mejorar", incoherente: "Sin coherencia", sin: "Sin evaluar",
  assignTitle: "Evalúa cada pilar", estHint: "Marca si cada pilar es coherente / a mejorar / sin coherencia",
  cadencia: "Cadencia", pregunta: "Responde", puntaje: "Alineación", coherentes: "pilares coherentes",
  regla: "La regla", adviceTitle: "Tu rumbo desde hoy", casesTitle: "La historia lo demuestra",
  casesWin: "Pirámide alineada", casesLose: "Pirámide con grietas", empty: "—", noText: "Sin escribir",
};

const EN: typeof ES = {
  chip: "Pillars", sheetTitle: "The 7 Pillars", sheetTag: "The pyramid that aligns EVERYTHING · from Values to Accountability",
  write: "Write", save: "Save", saved: "Saved", editTitle: "Write the plan · Pillars",
  coherente: "Coherent", mejorar: "To improve", incoherente: "Not coherent", sin: "Not rated",
  assignTitle: "Rate each pillar", estHint: "Mark each pillar as coherent / to improve / not coherent",
  cadencia: "Cadence", pregunta: "Answers", puntaje: "Alignment", coherentes: "coherent pillars",
  regla: "The rule", adviceTitle: "Your course from today", casesTitle: "History proves it",
  casesWin: "Aligned pyramid", casesLose: "Cracked pyramid", empty: "—", noText: "Not written",
};

export type PilarLabels = typeof ES;
export const pilarLabels = (en: boolean): PilarLabels => (en ? EN : ES);
