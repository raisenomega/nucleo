// Columna izquierda de la consola: tenants con tickets. Semaforo: rojo = por responder (open),
// verde = respondido pendiente de cierre, gris = nada. Badge = cuenta de lo que pide atencion.
export type TenantGroup = { id: string; name: string | null; open: number; answered: number; total: number };

export function HelpTenantList({ groups, sel, onSel }: { groups: TenantGroup[]; sel: string | null; onSel: (id: string) => void }) {
  return (
    <div className="space-y-1">
      {groups.map((g) => {
        const border = g.open > 0 ? "border-destructive" : g.answered > 0 ? "border-green-500" : "border-transparent";
        return (
          <button key={g.id} type="button" onClick={() => onSel(g.id)}
            className={`flex w-full items-center justify-between gap-2 rounded-lg border-l-2 ${border} px-3 py-2 text-left text-sm ${sel === g.id ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
            <span className="truncate">{g.name ?? g.id}</span>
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
