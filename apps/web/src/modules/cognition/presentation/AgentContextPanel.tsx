// Columna derecha: contexto del agente + cola de aprobaciones + A2A (placeholder, read-only).
export function AgentContextPanel() {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Contexto</p>
      <p className="mt-2 text-sm text-muted-foreground">
        Aquí verás el contexto del agente, la cola de aprobaciones y las consultas entre agentes (A2A),
        cuando el agente esté activo y conversando.
      </p>
    </div>
  );
}
