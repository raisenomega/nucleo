import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { WeekViewHeader } from "@agenda/presentation/week-view/WeekViewHeader";
import { WeekViewGrid } from "@agenda/presentation/week-view/WeekViewGrid";
import { weekDays, addDays, localDate } from "@agenda/utils/week-navigation";
import type { Appointment } from "@agenda/domain/appointment.types";
import type { BlockedPeriod } from "@agenda/domain/blocked-period.types";
import type { AgendaNote } from "@cognition/domain/agent-agenda.types";
import { AgentNoteChip } from "@cognition/presentation/AgentNoteChip";

export function AppointmentWeekView({ monday, hourRange, appts, blocked, notes, onWeek, onCreate, onEdit, onReschedule, onNote }: {
  monday: Date; hourRange: [number, number]; appts: Appointment[]; blocked: BlockedPeriod[]; notes: AgendaNote[];
  onWeek: (d: Date) => void; onCreate: (day: Date, mm: number) => void; onEdit: (a: Appointment) => void; onReschedule: (id: string, startMs: number) => void; onNote: (n: AgendaNote) => void;
}) {
  const { t } = useI18n();
  const days = weekDays(monday);
  const inWeek = notes.filter((n) => days.some((d) => localDate(d) === n.dueDate));
  const a = days[0]!, b = days[6]!;
  const label = `${a.getDate()}/${a.getMonth() + 1} – ${b.getDate()}/${b.getMonth() + 1}`;
  const btn = "rounded-lg border border-border p-2";
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onWeek(addDays(monday, -7))} aria-label={t("agendaPrevWeek")} className={btn}><ChevronLeft className="h-4 w-4" /></button>
        <button type="button" onClick={() => onWeek(new Date())} className="rounded-lg border border-border px-3 py-2 text-sm">{t("agendaToday")}</button>
        <button type="button" onClick={() => onWeek(addDays(monday, 7))} aria-label={t("agendaNextWeek")} className={btn}><ChevronRight className="h-4 w-4" /></button>
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <div className="rounded-lg border border-border">
        <WeekViewHeader days={days} onDay={(d) => onCreate(d, hourRange[0] * 60)} />
        {inWeek.length > 0 && <div className="space-y-0.5 border-b border-border p-2">{inWeek.map((n) => <AgentNoteChip key={n.id} note={n} onClick={onNote} />)}</div>}
        <WeekViewGrid monday={monday} hourRange={hourRange} appts={appts} blocked={blocked} onCreate={onCreate} onEdit={onEdit} onReschedule={onReschedule} />
      </div>
    </div>
  );
}
