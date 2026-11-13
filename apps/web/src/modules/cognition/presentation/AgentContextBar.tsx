import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";

// Barra de contexto (derecha): qué mira el agente, cola de aprobaciones (human-in-the-loop) y A2A.
// Placeholder por ahora; se llena cuando el agente consulta datos y propone acciones (R8+).
export function AgentContextBar({ agent, open }: { agent: CatalogAgent; open: boolean }) {
  return (
    <aside className={`no-scrollbar shrink-0 overflow-y-auto border-l border-border bg-sidebar-background transition-all duration-200 ${open ? "w-72" : "w-0"}`}>
      {open && (
        <div className="space-y-4 p-4 text-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Contexto</p>
            <p className="mt-1 text-muted-foreground">Lo que {agent.name} está mirando. Se completa cuando el agente consulta tus datos.</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Cola de aprobaciones</p>
            <p className="mt-1 text-muted-foreground">Sin acciones pendientes. Aquí aprobarás lo que un agente quiera ejecutar.</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Agentes consultados (A2A)</p>
            <p className="mt-1 text-muted-foreground">—</p>
          </div>
        </div>
      )}
    </aside>
  );
}
