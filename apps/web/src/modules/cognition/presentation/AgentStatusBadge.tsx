import type { AgentStatus, AgentKind } from "@cognition/domain/agent-roster";

// Badge honesto de estado + tipo del agente (determinista vs IA).
const STATUS: Record<AgentStatus, { label: string; cls: string }> = {
  vivo: { label: "Vivo", cls: "text-accent border-accent" },
  no_construido: { label: "No construido", cls: "text-muted-foreground border-border" },
};
const KIND: Record<AgentKind, string> = { ia: "IA", determinista: "Determinista" };

export function AgentStatusBadge({ status, kind }: { status: AgentStatus; kind: AgentKind }) {
  const s = STATUS[status];
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`rounded border px-1.5 py-0.5 text-xs font-bold ${s.cls}`}>{s.label}</span>
      <span className="rounded border border-border px-1.5 py-0.5 text-xs text-muted-foreground">{KIND[kind]}</span>
    </span>
  );
}
