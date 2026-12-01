import { AppointmentListView } from "@agenda/presentation/AppointmentListView";
import { AppointmentWeekView } from "@agenda/presentation/week-view/AppointmentWeekView";
import { AppointmentMonthView } from "@agenda/presentation/month-view/AppointmentMonthView";
import type { Appointment } from "@agenda/domain/appointment.types";
import type { BlockedPeriod } from "@agenda/domain/blocked-period.types";
import type { AgendaNote } from "@cognition/domain/agent-agenda.types";

export function AgendaViews(p: {
  view: string; monday: Date; month: Date; hourRange: [number, number]; appts: Appointment[]; origins: Record<string, string>; blocked: BlockedPeriod[]; notes: AgendaNote[];
  onEdit: (a: Appointment) => void; onDelete: (id: string) => void; onCreate: (day: Date, mm: number) => void; onNote: (n: AgendaNote) => void;
  onReschedule: (id: string, startMs: number) => void; onWeek: (d: Date) => void; onMonth: (d: Date) => void; onDay: (d: Date) => void;
}) {
  if (p.view === "week") return <AppointmentWeekView monday={p.monday} hourRange={p.hourRange} appts={p.appts} blocked={p.blocked} notes={p.notes} onWeek={p.onWeek} onCreate={p.onCreate} onEdit={p.onEdit} onReschedule={p.onReschedule} onNote={p.onNote} />;
  if (p.view === "month") return <AppointmentMonthView month={p.month} appts={p.appts} origins={p.origins} notes={p.notes} blocked={p.blocked} onMonth={p.onMonth} onDay={p.onDay} onNote={p.onNote} />;
  return <AppointmentListView list={p.appts} origins={p.origins} notes={p.notes} onEdit={p.onEdit} onDelete={p.onDelete} onNote={p.onNote} />;
}
