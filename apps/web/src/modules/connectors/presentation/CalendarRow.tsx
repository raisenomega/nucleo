import { Video, Calendar } from "lucide-react";
import type { Appointment } from "@agenda/domain/appointment.types";

// Fila de cita con la MISMA capa visual EXACTA que la bandeja de entrada (ley). Clic → modal de detalle.
export function CalendarRow({ a, onOpen }: { a: Appointment; onOpen: () => void }) {
  const Icon = a.meetingLink ? Video : Calendar;
  return (
    <div onClick={onOpen} className="group flex cursor-pointer items-center gap-2 border-b border-border bg-card px-2 py-2 text-sm hover:bg-secondary">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="w-32 shrink-0 truncate font-bold text-foreground md:w-40">{a.leadName || a.title}</span>
      <span className="min-w-0 flex-1 truncate text-muted-foreground">{a.title}{a.notes ? ` — ${a.notes.replace(/\n/g, " ")}` : ""} · {a.status}</span>
      <span className="ml-auto shrink-0 text-xs text-muted-foreground">{new Date(a.startsAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
    </div>
  );
}
