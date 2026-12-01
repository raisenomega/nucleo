import { sameDay } from "@agenda/utils/week-navigation";
import type { Appointment } from "@agenda/domain/appointment.types";
import type { AgendaNote } from "@cognition/domain/agent-agenda.types";
import { AgentNoteChip } from "@cognition/presentation/AgentNoteChip";

// Celda de día del mes: muestra las citas como LÍNEAS (hasta 3 + "+N"), no un número. Las de Google Calendar
// van en azul para identificar su procedencia; las nativas en el color de marca.
export function MonthViewDayCell({ day, inMonth, appts, origins, notes, blocked, onClick, onNote }: {
  day: Date; inMonth: boolean; appts: Appointment[]; origins: Record<string, string>; notes: AgendaNote[]; blocked: boolean; onClick: () => void; onNote: (n: AgendaNote) => void;
}) {
  const today = new Date();
  return (
    <div onClick={onClick}
      className={`flex min-h-[84px] cursor-pointer flex-col items-start gap-1 border border-border p-1 text-left text-xs ${inMonth ? "" : "opacity-40"} ${blocked ? "bg-muted/30" : ""}`}>
      <span className={sameDay(day, today) ? "flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground" : "text-foreground"}>{day.getDate()}</span>
      {notes.length > 0 && <div className="w-full space-y-0.5">{notes.map((n) => <AgentNoteChip key={n.id} note={n} onClick={onNote} />)}</div>}
      {appts.length > 0 && (
        <div className="w-full space-y-0.5">
          {appts.slice(0, 3).map((a) => (
            <span key={a.id} className={`block truncate rounded px-1 text-[10px] font-medium ${origins[a.id] === "google_workspace" ? "bg-blue-500/15 text-blue-600" : "bg-primary/10 text-foreground"}`}>{a.title}</span>
          ))}
          {appts.length > 3 && <span className="block px-1 text-[10px] text-muted-foreground">+{appts.length - 3}</span>}
        </div>
      )}
    </div>
  );
}
