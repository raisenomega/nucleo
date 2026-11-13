import { sameDay } from "@agenda/utils/week-navigation";
import type { Appointment } from "@agenda/domain/appointment.types";
import type { AgendaNote } from "@cognition/domain/agent-agenda.types";
import { AgentNoteChip } from "@cognition/presentation/AgentNoteChip";

const badgeColor = (a: Appointment[]) =>
  a.some((x) => x.status === "no-show") ? "bg-orange-500" : a.some((x) => x.status === "cancelada") ? "bg-red-500/70"
    : a.length > 0 && a.every((x) => x.status === "completada") ? "bg-green-500" : "bg-primary";

export function MonthViewDayCell({ day, inMonth, appts, notes, blocked, onClick, onNote }: {
  day: Date; inMonth: boolean; appts: Appointment[]; notes: AgendaNote[]; blocked: boolean; onClick: () => void; onNote: (n: AgendaNote) => void;
}) {
  const today = new Date();
  return (
    <div onClick={onClick}
      className={`flex min-h-[72px] cursor-pointer flex-col items-start gap-1 border border-border p-1 text-left text-xs ${inMonth ? "" : "opacity-40"} ${blocked ? "bg-muted/30" : ""}`}>
      <span className={sameDay(day, today) ? "flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground" : "text-foreground"}>{day.getDate()}</span>
      {notes.length > 0 && <div className="w-full space-y-0.5">{notes.map((n) => <AgentNoteChip key={n.id} note={n} onClick={onNote} />)}</div>}
      {appts.length > 0 && <span className={`mt-auto rounded-full px-1.5 text-[10px] font-bold text-white ${badgeColor(appts)}`}>{appts.length}</span>}
    </div>
  );
}
