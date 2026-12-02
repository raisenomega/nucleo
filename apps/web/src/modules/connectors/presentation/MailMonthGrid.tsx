import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { Appointment } from "@agenda/domain/appointment.types";

// Grid de mes propio: clic en una CITA ya agendada → modal de detalle (onOpen); clic en el día → nueva cita (onNewDay).
export function MailMonthGrid({ month, appts, onMonth, onOpen, onNewDay }: {
  month: Date; appts: Appointment[]; onMonth: (d: Date) => void; onOpen: (a: Appointment) => void; onNewDay: (d: Date) => void;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first); start.setDate(1 - first.getDay());
  const days = Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  const dow = es ? ["D", "L", "M", "M", "J", "V", "S"] : ["S", "M", "T", "W", "T", "F", "S"];
  const byDay = (d: Date) => appts.filter((a) => { const s = new Date(a.startsAt); return s.getDate() === d.getDate() && s.getMonth() === d.getMonth() && s.getFullYear() === d.getFullYear(); });
  const label = month.toLocaleDateString(es ? "es" : "en", { month: "long", year: "numeric" });
  const nav = (n: number) => onMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="flex items-center justify-between border-b border-border p-2">
        <button type="button" onClick={() => nav(-1)} className="rounded p-1 text-muted-foreground hover:bg-secondary"><ChevronLeft className="h-4 w-4" /></button>
        <span className="text-sm font-bold capitalize text-foreground">{label}</span>
        <button type="button" onClick={() => nav(1)} className="rounded p-1 text-muted-foreground hover:bg-secondary"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="grid grid-cols-7 border-b border-border bg-secondary/40 text-center text-[10px] font-bold text-muted-foreground">{dow.map((x, i) => <div key={i} className="py-1">{x}</div>)}</div>
      <div className="grid grid-cols-7">
        {days.map((d, i) => { const inM = d.getMonth() === month.getMonth(); const list = byDay(d); return (
          <div key={i} className={`min-h-[64px] border-b border-r border-border p-1 ${inM ? "" : "bg-secondary/30"}`}>
            <button type="button" onClick={() => onNewDay(d)} title={es ? "Nueva cita" : "New"} className={`block text-[10px] ${inM ? "text-foreground" : "text-muted-foreground"} hover:underline`}>{d.getDate()}</button>
            {list.slice(0, 3).map((a) => <button key={a.id} type="button" onClick={() => onOpen(a)} className="mt-0.5 block w-full truncate rounded bg-primary/15 px-1 text-left text-[10px] text-foreground hover:bg-primary/25">{a.title}</button>)}
            {list.length > 3 && <span className="px-1 text-[10px] text-muted-foreground">+{list.length - 3}</span>}
          </div>
        ); })}
      </div>
    </div>
  );
}
