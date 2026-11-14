import type { BacklogItem, BacklogStatus } from "@cognition/domain/agent-backlog.types";

const SEV: Record<string, string> = { high: "bg-red-500", medium: "bg-amber-500", low: "bg-slate-400" };
const STATUS: BacklogStatus[] = ["open", "in_progress", "resolved", "dismissed"];
const STLABEL: Record<BacklogStatus, string> = { open: "Abierto", in_progress: "En curso", resolved: "Resuelto", dismissed: "Descartado" };

// Una entrada del backlog: severidad + título + metadatos + precedente/ubicación/fix + selector de estado.
export function AgentBacklogRow({ item, onStatus }: { item: BacklogItem; onStatus: (id: string, s: BacklogStatus) => void }) {
  const done = item.status === "resolved" || item.status === "dismissed";
  return (
    <div className={`rounded-xl border border-border p-3 ${done ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-2">
        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${SEV[item.severity] ?? "bg-slate-400"}`} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold text-foreground">{item.title}</p>
            <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">{item.category}</span>
            <span className="rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">{item.scope}</span>
            {item.source === "agent" && <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary">auto</span>}
            {item.seenCount > 1 && <span className="text-[10px] text-muted-foreground">×{item.seenCount}</span>}
          </div>
          {item.precedent && <p className="mt-1 text-xs text-muted-foreground">{item.precedent}</p>}
          {item.location && <p className="mt-1 text-[11px] text-muted-foreground"><b>Ubicación:</b> {item.location}</p>}
          {item.proposedFix && <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400"><b>Fix:</b> {item.proposedFix}</p>}
        </div>
        <select value={item.status} onChange={(e) => onStatus(item.id, e.target.value as BacklogStatus)}
          className="shrink-0 rounded-lg border border-border bg-background p-1 text-xs text-foreground">
          {STATUS.map((s) => <option key={s} value={s}>{STLABEL[s]}</option>)}
        </select>
      </div>
    </div>
  );
}
