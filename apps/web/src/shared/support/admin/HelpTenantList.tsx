// Columna izquierda de la consola: tenants con tickets. Semaforo por PUNTO: rojo = por responder
// (open), verde = respondido pendiente de cierre, apagado = nada. Badge = cuenta de lo que pide atencion.
import { statusDot } from "@shared/support/support-ui";
import { HelpDot } from "@shared/support/HelpDot";

export type TenantGroup = { id: string; name: string | null; open: number; answered: number; total: number };

export function HelpTenantList({ groups, sel, onSel }: { groups: TenantGroup[]; sel: string | null; onSel: (id: string) => void }) {
  return (
    <div className="space-y-1">
      {groups.map((g) => {
        const dot = statusDot(g.open > 0 ? "open" : g.answered > 0 ? "answered" : "closed", { admin: true });
        return (
          <button key={g.id} type="button" onClick={() => onSel(g.id)}
            className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm ${sel === g.id ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
            <span className="flex min-w-0 items-center gap-1.5"><HelpDot cls={dot} /><span className="truncate">{g.name ?? g.id}</span></span>
            {g.open > 0
              ? <span className="shrink-0 rounded-full bg-destructive px-1.5 text-xs text-destructive-foreground">{g.open}</span>
              : g.answered > 0
                ? <span className="shrink-0 rounded-full bg-green-500 px-1.5 text-xs text-white">{g.answered}</span>
                : <span className="shrink-0 rounded-full bg-secondary px-1.5 text-xs">{g.total}</span>}
          </button>
        );
      })}
    </div>
  );
}
