// Etiquetas UI (ES/EN) de la sesión Destino·CEO. El contenido editorial largo vive en destino.content / destino.b1.
const ES = {
  sheetTitle: "Destino → CEO", sheetTag: "Quién eres y a dónde vas · la base que gobierna la OPSP",
  lectura: "Lectura", llenar: "Llenar campos",
  understood: "Entendí", notUnderstood: "No entendí", understoodDone: "Entendí", notUnderstoodDone: "No entendí",
  readGate: "Marca si entendiste (o no) esta lectura para habilitar los campos de este bloque.",
  locked: "bloqueado · lee y marca el bloque en la pestaña Lectura",
  persist: "Tu avance se mantiene al cambiar de pestaña y entre sesiones. Puedes ir y volver las veces que necesites; pulsa Guardar para no perderlo.",
  save: "Guardar", saved: "Guardado", feeds: "Alimenta", sources: "Fuentes", books: "Libros de apoyo", example: "Ejemplo",
  progressTitle: "Tu avance por bloque", fillComplete: "Completo", fillPartial: "Incompleto", fillEmpty: "No lleno", goBlock: "Ir al bloque",
  soon: "Próximamente",
};

const EN: typeof ES = {
  sheetTitle: "Destiny → CEO", sheetTag: "Who you are and where you go · the base that governs the OPSP",
  lectura: "Reading", llenar: "Fill in",
  understood: "Got it", notUnderstood: "Didn't get it", understoodDone: "Got it", notUnderstoodDone: "Didn't get it",
  readGate: "Mark whether you understood (or not) this reading to unlock this block's fields.",
  locked: "locked · read and mark the block in the Reading tab",
  persist: "Your progress stays when you switch tabs and between sessions. Go back and forth as often as you need; press Save so it isn't lost.",
  save: "Save", saved: "Saved", feeds: "Feeds", sources: "Sources", books: "Supporting books", example: "Example",
  progressTitle: "Your progress by block", fillComplete: "Complete", fillPartial: "Incomplete", fillEmpty: "Empty", goBlock: "Go to block",
  soon: "Coming soon",
};

export type DestinoLabels = typeof ES;
export const destinoLabels = (en: boolean): DestinoLabels => (en ? EN : ES);
