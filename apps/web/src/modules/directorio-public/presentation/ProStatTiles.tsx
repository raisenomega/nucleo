import { Eye } from "lucide-react";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-R5 · Fila de KPIs + acción rápida del panel del pro, con el estilo de tarjeta del dashboard del tenant.
const TILE = "rounded-lg border border-border bg-card p-3";
export function ProStatTiles({ nuevas, propuestas, c, onViewProfile }: {
  nuevas: number; propuestas: number; c: ProPortalCopy; onViewProfile: () => void;
}) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className={TILE}><p className="text-xs text-muted-foreground">{c.dashNew}</p><p className="text-lg font-bold text-foreground">{nuevas}</p></div>
      <div className={TILE}><p className="text-xs text-muted-foreground">{c.dashProposed}</p><p className="text-lg font-bold text-foreground">{propuestas}</p></div>
      <div className={TILE}><p className="text-xs text-muted-foreground">{c.dashProfile}</p><p className="text-lg font-bold text-foreground">{c.dashActiveTag}</p></div>
      <button type="button" onClick={onViewProfile} className={`${TILE} flex items-center gap-2 text-left transition hover:border-primary`}>
        <Eye className="h-5 w-5 shrink-0 text-muted-foreground" />
        <span className="text-sm font-bold text-foreground">{c.dashGoProfile}</span>
      </button>
    </div>
  );
}
