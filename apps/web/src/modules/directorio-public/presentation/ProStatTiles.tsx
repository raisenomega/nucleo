import { formatCurrency } from "@shared/lib/format";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-R6 · Fila de KPIs del panel del pro (estilo tarjeta del tenant). Card 3 combina Adjudicados (verde) /
// Rechazados (rojo). Card 4 = Balance: dinero cobrado (placeholder $0 hasta integrar Stripe).
const TILE = "rounded-lg border border-border bg-card p-3";
export function ProStatTiles({ nuevas, propuestas, adjudicados, rechazados, c }: {
  nuevas: number; propuestas: number; adjudicados: number; rechazados: number; c: ProPortalCopy;
}) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className={TILE}><p className="text-xs text-muted-foreground">{c.dashNew}</p><p className="text-lg font-bold text-foreground">{nuevas}</p></div>
      <div className={TILE}><p className="text-xs text-muted-foreground">{c.dashProposed}</p><p className="text-lg font-bold text-foreground">{propuestas}</p></div>
      <div className={TILE}>
        <p className="text-xs text-muted-foreground">{c.dashAwarded} / {c.dashRejected}</p>
        <p className="text-lg font-bold"><span className="text-green-600">{adjudicados}</span> <span className="text-muted-foreground">/</span> <span className="text-red-600">{rechazados}</span></p>
      </div>
      <div className={TILE}><p className="text-xs text-muted-foreground">{c.dashBalance}</p><p className="text-lg font-bold text-foreground">{formatCurrency(0)}</p></div>
    </div>
  );
}
