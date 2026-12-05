import { useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import { listSophiaQueries, type SophiaQueries } from "@shared/support/sophia-log";

// Resultado → etiqueta legible para el dueño (consola super-admin).
const OUTCOME_LABEL: Record<string, string> = {
  hit_determinista: "Resuelta (directa)", hit_ia: "Resuelta (IA)", charla: "Conversación (sin acción)",
  escalado: "Escalada a ticket", sin_destino: "Sin destino",
};

// Telemetría de Sophia (super-admin): TODA consulta registrada, con desglose por resultado. Separado del
// backlog de issues. Alimenta la mejora de precisión: qué pregunta la gente y si Sophia acertó.
export function SophiaQueriesCard() {
  const [data, setData] = useState<SophiaQueries | null>(null);
  useEffect(() => { void listSophiaQueries(30, 50).then(setData); }, []);
  if (!data) return null;
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 shrink-0 text-accent" />
        <span className="text-sm font-semibold text-foreground">Consultas a Sophia</span>
        <span className="ml-auto text-xs text-muted-foreground">{data.total} · 30d</span>
      </div>
      {data.byOutcome.length > 0 ? (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {data.byOutcome.map((b) => (
            <span key={b.outcome} className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">{OUTCOME_LABEL[b.outcome] ?? b.outcome}: {b.n}</span>))}
        </div>) : null}
      {data.items.length > 0
        ? <ul className="mt-2 space-y-1">{data.items.slice(0, 6).map((i) => (
            <li key={i.id} className="truncate text-xs text-muted-foreground" title={OUTCOME_LABEL[i.outcome] ?? i.outcome}>· {i.question}</li>))}</ul>
        : <p className="mt-1.5 text-xs text-muted-foreground">Aún sin consultas registradas.</p>}
    </div>
  );
}
