import { X } from "lucide-react";
import type { AgendaNote } from "@cognition/domain/agent-agenda.types";
import { personaFor } from "@cognition/domain/agent-personas";

// Modal centrado con el detalle completo que dejó el agente en la agenda.
export function AgentAgendaNoteModal({ note, onClose }: { note: AgendaNote; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-border bg-background p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-foreground">{note.title}</h2>
          <button type="button" onClick={onClose} className="text-muted-foreground"><X className="h-5 w-5" /></button>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{note.dueDate}{note.dueTime ? ` · ${note.dueTime}` : ""} · Dejado por {personaFor(note.agentCode).persona}</p>
        {note.detail && <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">{note.detail}</p>}
      </div>
    </div>
  );
}
