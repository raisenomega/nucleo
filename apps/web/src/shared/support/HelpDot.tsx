// Punto del semaforo de soporte. cls vacio = apagado (no renderiza nada).
export function HelpDot({ cls }: { cls: string }) {
  if (!cls) return null;
  return <span aria-hidden className={`inline-block h-2 w-2 shrink-0 rounded-full ${cls}`} />;
}
