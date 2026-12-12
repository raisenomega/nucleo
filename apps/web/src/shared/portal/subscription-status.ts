import type { TranslationKey } from "@shared/i18n";

// Mapa HONESTO de estados reales de stripe_subscriptions (señal por bg-*, no border).
// El sistema solo conoce: active / past_due / canceled / cancel_at_period_end. NO existe "pausado".
export type SubBadge = { labelKey: TranslationKey | null; cls: string };

export function subBadge(status: string, cancelAtPeriodEnd: boolean): SubBadge {
  if (status === "canceled") return { labelKey: "subCanceled", cls: "bg-red-500/10 text-red-600" };
  if (cancelAtPeriodEnd) return { labelKey: "subCancelsAt", cls: "bg-amber-500/10 text-amber-600" };
  if (status === "past_due") return { labelKey: "subPastDue", cls: "bg-amber-500/10 text-amber-600" };
  if (status === "active") return { labelKey: "subActive", cls: "bg-green-500/10 text-green-600" };
  if (status === "trialing") return { labelKey: "subTrialing", cls: "bg-blue-500/10 text-blue-600" };
  return { labelKey: null, cls: "bg-secondary text-muted-foreground" };
}

// Badge HONESTO del cobro recurrente: estado real de stripe_payments.
export function subPayBadge(status: string): SubBadge {
  if (status === "succeeded") return { labelKey: "subPaySucceeded", cls: "bg-green-500/10 text-green-600" };
  if (status === "failed") return { labelKey: "subPayFailed", cls: "bg-red-500/10 text-red-600" };
  if (status === "refunded") return { labelKey: "subPayRefunded", cls: "bg-secondary text-muted-foreground" };
  if (status === "pending") return { labelKey: "subPayPending", cls: "bg-amber-500/10 text-amber-600" };
  return { labelKey: null, cls: "bg-secondary text-muted-foreground" };
}
