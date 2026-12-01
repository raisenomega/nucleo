import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { STATUS_LABEL, STATUS_COLOR } from "@agenda/presentation/appointment-status.const";
import { Pagination } from "@shared/components/Pagination";
import { useConnectorOrigins } from "@connectors/application/useConnectorOrigins.hook";
import { OriginBadge } from "@connectors/presentation/OriginBadge";
import type { Appointment } from "@agenda/domain/appointment.types";
import type { AgendaNote } from "@cognition/domain/agent-agenda.types";
import { personaFor } from "@cognition/domain/agent-personas";

const fmt = (s: string) => new Date(s).toLocaleString();

export function AppointmentListView({ list, notes, onEdit, onDelete, onNote }: { list: Appointment[]; notes: AgendaNote[]; onEdit: (a: Appointment) => void; onDelete: (id: string) => void; onNote: (n: AgendaNote) => void }) {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const origins = useConnectorOrigins("appointments");
  const visible = list.slice((page - 1) * 25, page * 25);
  return (
    <div className="space-y-3">
      {notes.length > 0 && (
        <div className="rounded-lg border border-border">
          {notes.map((n) => (
            <button key={n.id} type="button" onClick={() => onNote(n)} className="flex w-full items-center gap-3 border-t border-border p-3 text-left text-sm first:border-0 hover:bg-secondary">
              <CalendarClock className="h-4 w-4 shrink-0 text-accent" />
              <span className="w-28 shrink-0 text-muted-foreground">{n.dueDate}</span>
              <span className="flex-1 font-medium text-foreground">{n.title}</span>
              <span className="hidden text-xs text-muted-foreground sm:inline">{personaFor(n.agentCode).persona}</span>
            </button>
          ))}
        </div>
      )}
      <div className="rounded-lg border border-border">
      {visible.map((a) => (
        <div key={a.id} onClick={() => onEdit(a)} className="flex cursor-pointer items-center gap-3 border-t border-border p-3 text-sm transition-colors first:border-0 hover:bg-secondary">
          <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_COLOR[a.status]}`} aria-hidden />
          <span className="hidden w-40 shrink-0 text-muted-foreground sm:inline">{fmt(a.startsAt)}</span>
          <span className="flex-1 font-medium text-foreground">{a.title}{origins[a.id] && <OriginBadge connectorKey={origins[a.id]!} />}</span>
          <span className="hidden text-xs text-muted-foreground md:inline">{a.leadName || ""}{a.serviceName ? ` · ${a.serviceName}` : ""}</span>
          <span className="rounded bg-secondary px-2 py-0.5 text-xs">{t(STATUS_LABEL[a.status])}</span>
          <button type="button" onClick={(e) => { e.stopPropagation(); onDelete(a.id); }} aria-label={t("delete")} className="text-destructive">×</button>
        </div>))}
      {list.length === 0 && <p className="p-4 text-sm text-muted-foreground">{t("agendaNoAppointments")}</p>}
      </div>
      <Pagination total={list.length} page={page} pageSize={25} onPageChange={setPage} />
    </div>
  );
}
