import { Check, Loader2 } from "lucide-react";
import { agentMeta } from "@cognition/domain/agent-meta";
import { personaFor } from "@cognition/domain/agent-personas";
import type { Turn } from "@cognition/application/useAgentBoard.hook";

// Chips de participantes. En reposo = SELECTOR: gris apagado; ✓ dentro de la burbuja del seleccionado.
// En ejecución = LÍNEA DE TIEMPO: el chip se enciende en el turno del agente (pending→running→done).
export function AgentBoardChips({ codes, selected, turn, busy, onToggle }: {
  codes: string[]; selected: string[]; turn: Record<string, Turn>; busy: boolean; onToggle: (c: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {codes.map((c) => {
        const on = selected.includes(c);
        const st = turn[c];
        const cls = busy
          ? st === "done" ? "bg-green-500/15 text-green-600" : st === "running" ? "bg-amber-500/15 text-amber-600" : "bg-muted text-muted-foreground/60"
          : on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground/60";
        return (
          <button key={c} type="button" onClick={() => { if (!busy) onToggle(c); }} disabled={busy}
            title={`${personaFor(c).persona} · ${agentMeta(c).label}`}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold disabled:cursor-default ${cls}`}>
            {busy && st === "running" && <Loader2 className="h-3 w-3 animate-spin" />}
            {((busy && st === "done") || (!busy && on)) && <Check className="h-3 w-3" />}
            {agentMeta(c).label}
          </button>
        );
      })}
    </div>
  );
}
