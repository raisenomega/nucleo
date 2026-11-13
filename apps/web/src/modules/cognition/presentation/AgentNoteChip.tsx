import { CalendarClock } from "lucide-react";
import type { AgendaNote } from "@cognition/domain/agent-agenda.types";

// Chip compacto de una nota de agente para la celda de la agenda. Clic → abre el modal (stopPropagation
// para no disparar el clic del día).
export function AgentNoteChip({ note, onClick }: { note: AgendaNote; onClick: (n: AgendaNote) => void }) {
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); onClick(note); }}
      className="flex w-full items-center gap-1 truncate rounded bg-secondary px-1 py-0.5 text-left text-[10px] font-medium text-foreground hover:bg-accent hover:text-primary-foreground">
      <CalendarClock className="h-3 w-3 shrink-0 text-accent" />
      <span className="truncate">{note.title}</span>
    </button>
  );
}
