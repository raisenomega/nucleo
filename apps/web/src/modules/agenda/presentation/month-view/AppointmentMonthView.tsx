import { MonthViewHeader } from "@agenda/presentation/month-view/MonthViewHeader";
import { MonthViewGrid } from "@agenda/presentation/month-view/MonthViewGrid";
import type { Appointment } from "@agenda/domain/appointment.types";
import type { BlockedPeriod } from "@agenda/domain/blocked-period.types";
import type { AgendaNote } from "@cognition/domain/agent-agenda.types";

export function AppointmentMonthView({ month, appts, origins, notes, blocked, onMonth, onDay, onNote }: {
  month: Date; appts: Appointment[]; origins: Record<string, string>; notes: AgendaNote[]; blocked: BlockedPeriod[]; onMonth: (d: Date) => void; onDay: (d: Date) => void; onNote: (n: AgendaNote) => void;
}) {
  return (
    <div className="space-y-2">
      <MonthViewHeader month={month} onMonth={onMonth} />
      <MonthViewGrid month={month} appts={appts} origins={origins} notes={notes} blocked={blocked} onDay={onDay} onNote={onNote} />
    </div>
  );
}
