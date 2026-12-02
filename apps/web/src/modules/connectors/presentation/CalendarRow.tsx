import { Video } from "lucide-react";
import type { Appointment } from "@agenda/domain/appointment.types";

// Fila de cita (como la bandeja): clic abre el modal de detalle. Ícono de reunión si tiene enlace.
export function CalendarRow({ a, onOpen }: { a: Appointment; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-center gap-2 rounded-lg border border-border p-2 text-left hover:bg-secondary">
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">{a.title}</span>
        <span className="block truncate text-xs text-muted-foreground">{new Date(a.startsAt).toLocaleString()}{a.leadName ? ` · ${a.leadName}` : ""} · {a.status}</span>
      </span>
      {a.meetingLink && <Video className="h-4 w-4 shrink-0 text-muted-foreground" />}
    </button>
  );
}
