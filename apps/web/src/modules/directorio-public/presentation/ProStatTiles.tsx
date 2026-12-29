import { formatCurrency } from "@shared/lib/format";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";
import type { PanelSection } from "@directorio-public/presentation/ProPanelOutlet";

// DIR-R6/R8 · Fila de KPIs del panel del pro (estilo tarjeta del tenant), cliqueables: cada tarjeta renderiza su
// sección en el outlet de la derecha. Card 3 combina Adjudicados (verde) / Rechazados (rojo). Card 4 = Balance.
const TILE = "rounded-lg border border-border bg-card p-3 text-left transition hover:border-primary";
export function ProStatTiles({ nuevas, propuestas, adjudicados, rechazados, c, onPick }: {
  nuevas: number; propuestas: number; adjudicados: number; rechazados: number; c: ProPortalCopy; onPick: (s: PanelSection) => void;
}) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <button type="button" onClick={() => onPick("solicitudes")} className={TILE}><p className="text-xs text-muted-foreground">{c.dashNew}</p><p className="text-lg font-bold text-foreground">{nuevas}</p></button>
      <button type="button" onClick={() => onPick("solicitudes")} className={TILE}><p className="text-xs text-muted-foreground">{c.dashProposed}</p><p className="text-lg font-bold text-foreground">{propuestas}</p></button>
      <button type="button" onClick={() => onPick("adjudicados")} className={TILE}>
        <p className="text-xs text-muted-foreground">{c.dashAwarded} / {c.dashRejected}</p>
        <p className="text-lg font-bold"><span className="text-green-600">{adjudicados}</span> <span className="text-muted-foreground">/</span> <span className="text-red-600">{rechazados}</span></p>
      </button>
      <button type="button" onClick={() => onPick("facturacion")} className={TILE}><p className="text-xs text-muted-foreground">{c.dashBalance}</p><p className="text-lg font-bold text-foreground">{formatCurrency(0)}</p></button>
    </div>
  );
}
