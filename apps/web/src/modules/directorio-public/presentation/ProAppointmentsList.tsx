import { Trash2, Video } from "lucide-react";
import type { ProAppointment, AppointmentStatus } from "@shared/directorio/directorio-appointments";
import { statusLabel, type DirApptCopy } from "@directorio-public/data/directorio-appointments.copy";

const fmt = (s: string) => { try { return new Date(s).toLocaleString(); } catch { return s; } };
const DOT: Record<AppointmentStatus, string> = {
  agendada: "bg-amber-500", confirmada: "bg-emerald-500", completada: "bg-primary", cancelada: "bg-muted-foreground", no_show: "bg-red-500",
};

// DIR-R37c · Grid de citas del pro: fila clickeable (editar) + chip de estado + borrar.
export function ProAppointmentsList({ rows, c, onEdit, onDelete }: {
  rows: ProAppointment[]; c: DirApptCopy; onEdit: (a: ProAppointment) => void; onDelete: (id: string) => void;
}) {
  if (rows.length === 0) return <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">{c.empty}</p>;
  return (
    <div className="rounded-lg border border-border">
      {rows.map((a) => (
        <div key={a.id} onClick={() => onEdit(a)}
          className="flex cursor-pointer items-center gap-3 border-t border-border p-3 text-sm transition-colors first:border-0 hover:bg-secondary">
          <span className={`h-2 w-2 shrink-0 rounded-full ${DOT[a.status]}`} aria-hidden />
          <span className="hidden w-44 shrink-0 text-muted-foreground sm:inline">{fmt(a.startsAt)}</span>
          <span className="flex-1 font-medium text-foreground">{a.title}</span>
          <span className="hidden text-xs text-muted-foreground md:inline">{a.clientName}{a.serviceName ? ` · ${a.serviceName}` : ""}</span>
          {a.meetingLink && <a href={a.meetingLink} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} aria-label={c.startMeeting} title={c.startMeeting} className="text-primary hover:opacity-80"><Video className="h-4 w-4" /></a>}
          <span className="rounded bg-secondary px-2 py-0.5 text-xs">{statusLabel(c, a.status)}</span>
          <button type="button" onClick={(e) => { e.stopPropagation(); onDelete(a.id); }} aria-label={c.delete}
            className="text-muted-foreground hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
        </div>
      ))}
    </div>
  );
}
