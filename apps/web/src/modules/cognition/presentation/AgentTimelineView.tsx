import type { TimelineSpec } from "@cognition/domain/agent-artifacts";

// Línea de tiempo vertical: eventos con fecha, etiqueta y detalle opcional.
export function AgentTimelineView({ spec }: { spec: TimelineSpec }) {
  return (
    <div>
      <h2 className="mb-3 font-display text-xl font-bold text-foreground">{spec.title}</h2>
      <ol className="relative ml-2 space-y-4 border-l border-border pl-5">
        {spec.events.map((e, i) => (
          <li key={i} className="relative">
            <span className="absolute -left-[23px] top-1 h-2.5 w-2.5 rounded-full bg-accent" />
            <p className="text-xs font-bold text-muted-foreground">{e.date}</p>
            <p className="text-sm font-medium text-foreground">{e.label}</p>
            {e.detail && <p className="text-xs text-muted-foreground">{e.detail}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}
