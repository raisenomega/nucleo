import type { MembershipStatus } from "@admin/application/useMySubscription.hook";

// Estado de membresía. Colores por fondo (bg-*) para esquivar el gotcha del border-color global.
const MAP: Record<MembershipStatus, { es: string; cls: string }> = {
  active: { es: "Membresía activa", cls: "bg-emerald-50 text-emerald-700" },
  paused: { es: "Membresía pausada", cls: "bg-amber-50 text-amber-700" },
  disabled: { es: "Membresía desactivada", cls: "bg-neutral-100 text-neutral-600" },
  platform: { es: "Gestionada por la plataforma", cls: "bg-sky-50 text-sky-700" },
};

export function MembershipBadge({ status }: { status: MembershipStatus }) {
  const m = MAP[status];
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${m.cls}`}>{m.es}</span>;
}
