// Estado de facturación efectivo del tenant para gatear la UI (A2·2). Puro y testeable.
// active/platform/sin-fila → nunca bloquea (protege super-admin, demo y tenants sin Stripe aún).
// paused dentro de la ventana de gracia (grace_until futuro) → aviso con cuenta regresiva, acceso completo.
// paused con gracia vencida, o disabled → bloqueo duro.
export type BillingState = "active" | "grace" | "blocked";

const DAY_MS = 86_400_000;

export function billingState(
  status: string | null | undefined,
  graceUntil: string | null | undefined,
  nowMs: number,
): { state: BillingState; daysLeft: number | null } {
  if (status !== "paused" && status !== "disabled") return { state: "active", daysLeft: null };
  if (status === "disabled") return { state: "blocked", daysLeft: null };
  const until = graceUntil ? Date.parse(graceUntil) : NaN;
  if (!Number.isFinite(until) || nowMs >= until) return { state: "blocked", daysLeft: null };
  return { state: "grace", daysLeft: Math.max(1, Math.ceil((until - nowMs) / DAY_MS)) };
}
