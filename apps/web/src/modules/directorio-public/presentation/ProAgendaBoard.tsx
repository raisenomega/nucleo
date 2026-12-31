import { useState } from "react";
import { CalendarDays, CalendarCog, Plus } from "lucide-react";
import { deleteAppointment, type ProAppointment } from "@shared/directorio/directorio-appointments";
import { useProAppointments } from "./useProAppointments.hook";
import { useProServices } from "./useProServices.hook";
import { ProAppointmentsList } from "./ProAppointmentsList";
import { ProAppointmentModal } from "./ProAppointmentModal";
import { ProAgendaConfig } from "./ProAgendaConfig";
import { DIR_APPT_COPY } from "@directorio-public/data/directorio-appointments.copy";
import type { DirLang } from "@directorio-public/data/copy";

// DIR-R37c · Tablero de Agenda del pro: grid de citas + Nueva Cita + engranaje → config (R37a/b).
export function ProAgendaBoard({ lang }: { lang: DirLang }) {
  const c = DIR_APPT_COPY[lang];
  const { rows, reload } = useProAppointments();
  const { rows: services } = useProServices();
  const [config, setConfig] = useState(false);
  const [modal, setModal] = useState<{ editing: ProAppointment | null } | null>(null);
  const btn = "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-foreground">
          <CalendarDays className="h-5 w-5 text-primary" />{config ? c.config : c.title}
        </h2>
        <div className="flex gap-2">
          {!config && <button type="button" onClick={() => setModal({ editing: null })} className={`${btn} bg-primary text-primary-foreground`}>
            <Plus className="h-4 w-4" />{c.newAppt}</button>}
          <button type="button" onClick={() => setConfig((v) => !v)} className={`${btn} bg-muted text-muted-foreground`}>
            {config ? <><CalendarDays className="h-4 w-4" />{c.back}</> : <><CalendarCog className="h-4 w-4" />{c.config}</>}
          </button>
        </div>
      </div>
      {config ? <ProAgendaConfig lang={lang} /> : (
        <ProAppointmentsList rows={rows ?? []} c={c} onEdit={(a) => setModal({ editing: a })}
          onDelete={(id) => void deleteAppointment(id).then(reload)} />
      )}
      {modal && <ProAppointmentModal lang={lang} editing={modal.editing} services={services ?? []}
        onClose={() => setModal(null)} onSaved={reload} />}
    </div>
  );
}
