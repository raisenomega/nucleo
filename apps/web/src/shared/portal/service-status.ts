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

// Badge HONESTO de cobro: pending=true → Por cobrar; pagado por suscripción Stripe (R-Recon1,
// stripe_subscription_id) → "Pagado (Stripe)" (procedencia, LEY); pagado de otra forma → Pagado.
export function payBadge(pending: boolean, stripe = false): { labelKey: TranslationKey; cls: string } {
  if (pending) return { labelKey: "svcToCollect", cls: "bg-amber-500/10 text-amber-600" };
  return stripe
    ? { labelKey: "svcPaidStripe", cls: "bg-green-500/10 text-green-600" }
    : { labelKey: "svcPaid", cls: "bg-green-500/10 text-green-600" };
}
