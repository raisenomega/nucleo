import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

// DIR-R4 · Card de acción del portal del pro. Reusa el estilo de tarjeta del dashboard del tenant
// (rounded border bg-card). Clickeable → abre su detalle en modal (ScreenModal), sin navegar.
export function ProActionCard({ icon, title, subtitle, metric, onClick }: {
  icon: ReactNode; title: string; subtitle: string; metric?: string; onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick}
      className="flex items-center gap-4 rounded-lg border border-border bg-card p-4 text-left transition hover:border-primary">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary text-foreground">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate font-display font-bold text-foreground">{title}</span>
          {metric ? <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">{metric}</span> : null}
        </span>
        <span className="mt-0.5 block truncate text-sm text-muted-foreground">{subtitle}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
    </button>
  );
}
