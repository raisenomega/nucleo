// Etiquetas legibles para tipos de tarea y estados del Libro Mayor de IA.
const TASKS: Record<string, string> = {
  chat: "Chat", informe: "Informe de Junta", mesa: "Mesa Colectiva", ping: "Prueba de conexión",
  board: "Mesa Colectiva", plan: "Plan de mesa", floor: "Mesa interna", intel: "Inteligencia", brief: "Resumen",
};
export const taskLabel = (t: string) => TASKS[t] ?? t;

// Estado de la tarea: exitosa / falló / quedó a mitad.
const STATUS: Record<string, { label: string; cls: string }> = {
  ok: { label: "✅ Exitosa", cls: "text-green-600" },
  failed: { label: "❌ Falló", cls: "text-destructive" },
  partial: { label: "⚠️ A mitad", cls: "text-amber-600" },
};
export const statusLabel = (s: string) => STATUS[s] ?? { label: s, cls: "text-muted-foreground" };
