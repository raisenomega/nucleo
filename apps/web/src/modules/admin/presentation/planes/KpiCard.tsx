import type { LucideIcon } from "lucide-react";

// Tarjeta KPI de Mi suscripción. Con `onClick` es clickeable (botón, hover ámbar); sin él es solo lectura.
// Colores por bg-* / ring-* para esquivar el gotcha del border-color global. Identidad núcleo.
export function KpiCard({ icon: Icon, label, value, onClick }: {
  icon: LucideIcon; label: string; value: string; onClick?: () => void;
}) {
  const body = (
    <>
      <div className="flex items-center gap-2 text-neutral-500">
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate text-xs font-bold uppercase tracking-wide">{label}</span>
      </div>
      <p className="mt-2 truncate text-xl font-bold text-neutral-900">{value}</p>
    </>
  );
  const cls = "block w-full rounded-2xl bg-neutral-50 p-4 text-left ring-1 ring-neutral-200";
  if (onClick) return <button type="button" onClick={onClick} className={`${cls} transition hover:ring-amber-400`}>{body}</button>;
  return <div className={cls}>{body}</div>;
}
