import { useState } from "react";
import { CalendarClock, X } from "lucide-react";
import { useAgentAgendaNotes } from "@cognition/application/useAgentAgendaNotes.hook";
import { supabaseAgentAgendaRepository } from "@cognition/infrastructure/supabase-agent-agenda.repository";
import { personaFor } from "@cognition/domain/agent-personas";

// Franja en la agenda con los recordatorios que dejaron los agentes (clic en un chip → detalle).
export function AgentAgendaReminders() {
  const notes = useAgentAgendaNotes(supabaseAgentAgendaRepository);
  const [open, setOpen] = useState<string | null>(null);
  if (notes.length === 0) return null;
  const sel = notes.find((n) => n.id === open);
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Recordatorios de tus agentes</p>
      <div className="flex flex-wrap gap-2">
        {notes.map((n) => (
          <button key={n.id} type="button" onClick={() => setOpen(n.id === open ? null : n.id)}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${n.id === open ? "border-accent bg-secondary" : "border-border hover:bg-secondary"}`}>
            <CalendarClock className="h-3.5 w-3.5 text-accent" />
            <span className="font-medium text-foreground">{n.title}</span>
            <span className="text-muted-foreground">· {n.dueDate}</span>
          </button>
        ))}
      </div>
      {sel && (
        <div className="mt-3 rounded-lg border border-border bg-background p-3">
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-sm font-bold text-foreground">{sel.title}</p>
            <button type="button" onClick={() => setOpen(null)} className="text-muted-foreground"><X className="h-4 w-4" /></button>
          </div>
          <p className="text-xs text-muted-foreground">{sel.dueDate}{sel.dueTime ? ` · ${sel.dueTime}` : ""} · Dejado por {personaFor(sel.agentCode).persona}</p>
          {sel.detail && <p className="mt-2 text-sm leading-relaxed text-foreground">{sel.detail}</p>}
        </div>
      )}
    </div>
  );
}
