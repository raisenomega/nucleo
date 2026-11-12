import type { AgentCard } from "@cognition/domain/agent-roster";

// Chip cascada: un chip por agente (punto = estado). El activo se resalta.
export function AgentChips({ agents, activeKey, onSelect }: {
  agents: readonly AgentCard[]; activeKey: string; onSelect: (key: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {agents.map((a) => {
        const on = activeKey === a.key;
        const dot = a.status === "vivo" ? "bg-accent" : "bg-foreground/30";
        return (
          <button key={a.key} type="button" onClick={() => onSelect(a.key)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-bold transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary text-foreground hover:bg-background"}`}>
            <span className={`h-2 w-2 rounded-full ${on ? "bg-primary-foreground" : dot}`} />{a.name}
          </button>
        );
      })}
    </div>
  );
}
