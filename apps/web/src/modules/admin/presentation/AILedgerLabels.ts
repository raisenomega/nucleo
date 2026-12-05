// Etiquetas legibles para tipos de tarea y estados del Libro Mayor de IA.
const TASKS: Record<string, string> = {
  chat: "Chat", informe: "Informe de Junta", mesa: "Mesa Colectiva", ping: "Prueba de conexión",
  board: "Mesa Colectiva", plan: "Plan de mesa", floor: "Mesa interna", intel: "Inteligencia", brief: "Resumen",
  judge: "Juez de calidad", close: "Cierre de junta",
};
export const taskLabel = (t: string) => TASKS[t] ?? t;

// Estado de la tarea: exitosa / falló / quedó a mitad. Icono lucide (SVG), nunca emoji (regla cero-emoji).
import { CheckCircle2, XCircle, AlertTriangle, Circle, type LucideIcon } from "lucide-react";
const STATUS: Record<string, { label: string; cls: string; Icon: LucideIcon }> = {
  ok: { label: "Exitosa", cls: "text-green-600", Icon: CheckCircle2 },
  failed: { label: "Falló", cls: "text-destructive", Icon: XCircle },
  partial: { label: "A mitad", cls: "text-amber-600", Icon: AlertTriangle },
};
export const statusLabel = (s: string) => STATUS[s] ?? { label: s, cls: "text-muted-foreground", Icon: Circle };

// Modelos (solo los que soportan caché; nunca claude-sonnet-5) + su etiqueta corta por tier.
export const MODEL_OPTIONS: { value: string; label: string }[] = [
  { value: "claude-haiku-5-5", label: "Haiku 5.5 · barato ($0.10/$0.50)" },
  { value: "claude-sonnet-5-5", label: "Sonnet 5.5 · estándar ($2/$10)" },
  { value: "claude-opus-5-5", label: "Opus 5.5 · premium ($4/$20)" },
];
const MODEL_SHORT: Record<string, string> = {
  "claude-haiku-5-5": "Haiku 5.5", "claude-sonnet-5-5": "Sonnet 5.5",
  "claude-opus-5-5": "Opus 5.5", "claude-sonnet-5": "Sonnet 5", "claude-opus-5": "Opus 5", "claude-opus-4-8": "Opus 4.8",
};
export const modelLabel = (m: string) => MODEL_SHORT[m] ?? m;
export const tierLabel = (t: string) => t === "floor" ? "Piso" : t === "premium" ? "Premium" : "Estándar";
