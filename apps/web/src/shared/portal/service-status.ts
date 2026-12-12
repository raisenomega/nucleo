import type { TranslationKey } from "@shared/i18n";

// Mapa HONESTO de estados reales de route_stops → etiqueta + color (señal por bg-*, no border).
// Estados verificados en vivo: Completada / Pendiente / No atendido. No existe "En progreso".
export type ServiceBadge = { labelKey: TranslationKey | null; cls: string };

export function serviceBadge(status: string): ServiceBadge {
  if (status === "Completada") return { labelKey: "svcAttended", cls: "bg-green-500/10 text-green-600" };
  if (status === "No atendido") return { labelKey: "svcNotServed", cls: "bg-red-500/10 text-red-600" };
  if (status === "Pendiente") return { labelKey: "svcScheduled", cls: "bg-secondary text-muted-foreground" };
  return { labelKey: null, cls: "bg-secondary text-muted-foreground" }; // desconocido → muestra el crudo
}

// Badge HONESTO de cobro: pending_collection=true → Por cobrar; false → Pagado. El origen (método)
// se muestra aparte desde payment_method (categoría registrada); no se infiere Stripe.
export function payBadge(pending: boolean): { labelKey: TranslationKey; cls: string } {
  return pending
    ? { labelKey: "svcToCollect", cls: "bg-amber-500/10 text-amber-600" }
    : { labelKey: "svcPaid", cls: "bg-green-500/10 text-green-600" };
}
