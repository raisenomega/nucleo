import type { Semaforo as Sem } from "../plan.types";

// Semáforo de solo-lectura: verde / ámbar / rojo (señal por color de fondo, no por borde — evita el gotcha de
// `* { border-color }` global). Cada fila lleva texto; vacío → placeholder tenue.
const ROWS: { k: keyof Sem; bg: string }[] = [
  { k: "verde", bg: "bg-emerald-500" },
  { k: "ambar", bg: "bg-amber-500" },
  { k: "rojo", bg: "bg-rose-500" },
];

export function Semaforo({ value, empty }: { value: Sem; empty: string }) {
  return (
    <div className="space-y-1.5">
      {ROWS.map(({ k, bg }) => (
        <div key={k} className="flex items-start gap-2 text-sm">
          <span className={`mt-1 h-3 w-3 shrink-0 rounded-sm ${bg}`} />
          <span className={`whitespace-pre-wrap ${value[k] ? "text-foreground" : "text-muted-foreground"}`}>{value[k] || empty}</span>
        </div>
      ))}
    </div>
  );
}
