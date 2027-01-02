import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { CenteredModal } from "@shared/components/CenteredModal";
import { saveAppointment, acceptAppointment, type ProAppointment, type ProAppointmentInput } from "@shared/directorio/directorio-appointments";
import type { ProService } from "@shared/directorio/directorio-services";
import { DIR_APPT_COPY, apptErr } from "@directorio-public/data/directorio-appointments.copy";
import { ProAppointmentFields } from "./ProAppointmentFields";
import type { DirLang } from "@directorio-public/data/copy";

const addMin = (iso: string, min: number) => (iso ? new Date(new Date(iso).getTime() + min * 60000).toISOString() : "");
const initial = (a: ProAppointment | null): ProAppointmentInput => ({
  serviceId: a?.serviceId ?? null, title: a?.title ?? "", clientName: a?.clientName ?? "", clientPhone: a?.clientPhone ?? "",
  clientEmail: a?.clientEmail ?? "", startsAt: a?.startsAt ?? "", endsAt: a?.endsAt ?? "", status: a?.status ?? "agendada", notes: a?.notes ?? "", meetingLink: a?.meetingLink ?? "",
});

// DIR-R37c · Modal Nueva/Editar cita del pro. Fin auto por duración del servicio; guarda con chequeo server-side.
export function ProAppointmentModal({ lang, editing, services, onClose, onSaved }: {
  lang: DirLang; editing: ProAppointment | null; services: ProService[]; onClose: () => void; onSaved: () => void;
}) {
  const c = DIR_APPT_COPY[lang];
  const sealed = editing?.bookedBy === "client"; // cita reservada por el cliente → el pro solo acepta/nota.
  const svc = services.find((s) => s.id === editing?.serviceId); // DIR-D-Pay-3 · monto a cobrar del servicio.
  const [form, setForm] = useState<ProAppointmentInput>(() => initial(editing));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = (p: Partial<ProAppointmentInput>) => setForm((f) => ({ ...f, ...p }));
  const durOf = (id: string | null) => services.find((s) => s.id === id)?.durationMinutes ?? 0;
  const onStart = (iso: string) => set({ startsAt: iso, endsAt: durOf(form.serviceId) ? addMin(iso, durOf(form.serviceId)) : form.endsAt });
  const onService = (id: string | null) => set({ serviceId: id, endsAt: durOf(id) && form.startsAt ? addMin(form.startsAt, durOf(id)) : form.endsAt });
  const onSave = async () => {
    setBusy(true); setErr(null);
    let e: string | null;
    if (sealed && editing) {
      e = await acceptAppointment(editing.id, form.status, form.notes);
    } else {
      if (!form.title.trim() || !form.startsAt || !form.endsAt) { setBusy(false); setErr(c.errBadRange); return; }
      e = await saveAppointment(editing?.id ?? null, form);
    }
    setBusy(false);
    if (e) { setErr(apptErr(c, e)); return; }
    onSaved(); onClose();
  };
  return (
    <CenteredModal title={sealed ? c.sealedTitle : editing ? c.edit : c.newAppt} icon={<CalendarPlus className="h-4 w-4 text-primary" />} onClose={onClose} closeLabel={c.back} widthClass="max-w-2xl">
      <div className="space-y-3">
        {sealed && <p className="rounded-md bg-secondary px-3 py-2 text-xs text-muted-foreground">{c.sealedNote}</p>}
        {sealed && svc && svc.reserveType !== "none" && svc.reservePrice != null &&
          <p className="text-xs font-bold text-green-700">{c.charge}: ${svc.reservePrice.toFixed(2)}</p>}
        <ProAppointmentFields form={form} set={set} services={services} c={c} onStart={onStart} onService={onService} readOnly={sealed} acceptMode={sealed} />
        {!sealed && form.serviceId && <p className="text-xs text-muted-foreground">{c.durHint}</p>}
        {err && <p className="text-xs font-medium text-red-600">{err}</p>}
        <button type="button" onClick={onSave} disabled={busy}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60">{busy ? c.saving : sealed ? c.accept : c.save}</button>
      </div>
    </CenteredModal>
  );
}
