// Columna izquierda de la consola: tenants con tickets. Badge = tickets no cerrados (origen del dato).
export type TenantGroup = { id: string; name: string | null; open: number; total: number };

export function HelpTenantList({ groups, sel, onSel }: { groups: TenantGroup[]; sel: string | null; onSel: (id: string) => void }) {
  return (
    <div className="space-y-1">
      {groups.map((g) => (
        <button key={g.id} type="button" onClick={() => onSel(g.id)}
          className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm ${sel === g.id ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
          <span className="truncate">{g.name ?? g.id}</span>
          {g.open > 0
            ? <span className="shrink-0 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{g.open}</span>
            : <span className="shrink-0 rounded-full bg-secondary px-1.5 text-xs">{g.total}</span>}
        </button>
      ))}
    </div>
  );
}
