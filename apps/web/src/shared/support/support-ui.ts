// Semaforo de soporte por PUNTO (bg-*, no depende de border-color — ese lo pisa la regla global
// `* { border-color }` de index.css). rojo = esperando (open) · verde = respondido (parpadea si
// no visto, lado tenant; fijo en admin) · "" = apagado (visto / cerrado / nada). Mismo verde del
// punto en vivo de agentes (green-500). Devuelve la clase bg del punto, o "" para no mostrarlo.
export function statusDot(status: string, opts: { unseen?: boolean; admin?: boolean } = {}): string {
  if (status === "open") return "bg-destructive";
  if (status !== "answered") return "";
  if (opts.admin) return "bg-green-500";
  return opts.unseen ? "bg-green-500 animate-pulse" : "";
}
