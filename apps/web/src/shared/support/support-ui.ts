// Semaforo por fila/hilo de soporte. rojo = esperando (open) · verde = respondido (parpadea si no visto,
// lado tenant) · gris = visto / cerrado. Mismo verde del punto en vivo de agentes (green-500).
export function ticketBorder(status: string, opts: { unseen?: boolean; admin?: boolean } = {}): string {
  if (status === "open") return "border-destructive";
  if (status === "answered") {
    if (opts.admin) return "border-green-500";
    return opts.unseen ? "border-green-500 animate-pulse" : "border-border";
  }
  return "border-border";
}
