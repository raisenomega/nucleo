import type { CatalogAgent, AgentMesa } from "@cognition/domain/agent-catalog.types";
import { MESA_LABEL } from "@cognition/domain/agent-catalog.types";
import { AgentListItem } from "@cognition/presentation/AgentListItem";

const MESAS: AgentMesa[] = ["finanzas_fiscal", "comercial", "operaciones", "compliance", "inteligencia"];

// Sidebar colapsable: angosto (solo iconos) por defecto; se expande al pasar el cursor.
export function AgentSidebar({ agents, active, selected, open, onHover, onPick }: {
  agents: readonly CatalogAgent[]; active: Set<string>; selected: string; open: boolean;
  onHover: (v: boolean) => void; onPick: (code: string) => void;
}) {
  return (
    <aside onMouseEnter={() => onHover(true)} onMouseLeave={() => onHover(false)}
      className={`flex shrink-0 flex-col overflow-y-auto border-r border-border bg-background transition-all duration-200 ${open ? "w-64" : "w-14"}`}>
      {MESAS.map((m) => {
        const items = agents.filter((a) => a.mesa === m);
        if (items.length === 0) return null;
        return (
          <div key={m} className="py-1">
            {open && <p className="truncate px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{MESA_LABEL[m]}</p>}
            {items.map((a) => (
              <AgentListItem key={a.code} agent={a} active={active.has(a.code)}
                selected={selected === a.code} compact={!open} onSelect={() => onPick(a.code)} />
            ))}
          </div>
        );
      })}
    </aside>
  );
}
