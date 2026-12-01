import { useState } from "react";
import { Navigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useAgendaController } from "@agenda/presentation/useAgendaController.hook";
import { AgendaToolbar } from "@agenda/presentation/AgendaToolbar";
import { AgendaViews } from "@agenda/presentation/AgendaViews";
import { AppointmentModal } from "@agenda/presentation/AppointmentModal";
import { AgentAgendaNoteModal } from "@cognition/presentation/AgentAgendaNoteModal";
import { useAgentAgendaNotes } from "@cognition/application/useAgentAgendaNotes.hook";
import { supabaseAgentAgendaRepository } from "@cognition/infrastructure/supabase-agent-agenda.repository";
import { getMondayOf, localDate, pad } from "@agenda/utils/week-navigation";
import { STATUSES, STATUS_LABEL } from "@agenda/presentation/appointment-status.const";
import { useConnectorOrigins } from "@connectors/application/useConnectorOrigins.hook";
import type { Appointment, AppointmentInput } from "@agenda/domain/appointment.types";
import type { AgendaNote } from "@cognition/domain/agent-agenda.types";

type Search = { view?: string; week?: string; month?: string };
const mondayFrom = (s?: string) => { if (!s) return getMondayOf(new Date()); const [y, m, d] = s.split("-"); return getMondayOf(new Date(Number(y), Number(m) - 1, Number(d))); };
const monthFrom = (s?: string) => { const n = new Date(); if (!s) return new Date(n.getFullYear(), n.getMonth(), 1); const [y, m] = s.split("-"); return new Date(Number(y), Number(m) - 1, 1); };

export function AgendaPage({ search, onSearch }: { search: Search; onSearch: (p: Search) => void }) {
  const { t, locale } = useI18n(); const { can } = useModuleAccess();
  const c = useAgendaController();
  const [status, setStatus] = useState("all");
  const [onlyGoogle, setOnlyGoogle] = useState(false);
  const origins = useConnectorOrigins("appointments");
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [creating, setCreating] = useState<string | null>(null);
  const [noteSel, setNoteSel] = useState<AgendaNote | null>(null);
  const notes = useAgentAgendaNotes(supabaseAgentAgendaRepository);
  if (!can("settings", "view")) return <Navigate to="/dashboard" />;
  const view = search.view ?? "list";
  const appts = c.appts.filter((a) => (status === "all" || a.status === status) && (!onlyGoogle || origins[a.id] === "google_workspace"));
  const chip = (v: string) => `rounded-full px-3 py-1 text-xs font-medium ${status === v ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`;
  async function onSave(input: AppointmentInput) { if (await c.saveApt(editing?.id ?? null, input)) { setEditing(null); setCreating(null); } }
  return (
    <div className="space-y-4 p-4 md:p-8">
      <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("agenda")}</h1>
      <p className="text-sm capitalize text-muted-foreground">{new Date().toLocaleDateString(locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setStatus("all")} className={chip("all")}>{t("agendaFilterAll")}</button>
        {STATUSES.map((s) => <button key={s} type="button" onClick={() => setStatus(s)} className={chip(s)}>{t(STATUS_LABEL[s])}</button>)}
        <button type="button" onClick={() => setOnlyGoogle((v) => !v)} title={locale === "es" ? "Solo Google Calendar" : "Google Calendar only"}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${onlyGoogle ? "bg-blue-500/15 ring-1 ring-blue-500" : "bg-secondary"}`}>
          <img src="https://cdn.simpleicons.org/googlecalendar" alt="" className="h-3.5 w-3.5" /><span className="text-blue-600">Calendar</span></button>
      </div>
      <AgendaToolbar view={view} onView={(v) => onSearch({ view: v })} onNew={() => setCreating("")} />
      {c.undoFn && <div className="flex items-center gap-3 rounded-lg bg-secondary p-2 text-sm"><span>{t("agendaRescheduled")}</span><button type="button" onClick={() => void c.undoFn?.()} className="font-bold text-foreground underline">{t("agendaUndo")}</button></div>}
      <AgendaViews view={view} monday={mondayFrom(search.week)} month={monthFrom(search.month)} hourRange={c.hourRange} appts={appts} origins={origins} blocked={c.blocked} notes={notes}
        onEdit={setEditing} onDelete={c.removeApt} onCreate={(day, mm) => setCreating(`${localDate(day)}T${pad(Math.floor(mm / 60))}:${pad(mm % 60)}`)} onReschedule={c.reschedule} onNote={setNoteSel}
        onWeek={(d) => onSearch({ week: localDate(getMondayOf(d)) })} onMonth={(d) => onSearch({ month: `${d.getFullYear()}-${pad(d.getMonth() + 1)}` })} onDay={(d) => onSearch({ view: "week", week: localDate(getMondayOf(d)) })} />
      {(creating !== null || editing) && <AppointmentModal initial={editing ?? undefined} defaultStart={creating ?? undefined} onSave={onSave} onClose={() => { setCreating(null); setEditing(null); }} />}
      {noteSel && <AgentAgendaNoteModal note={noteSel} onClose={() => setNoteSel(null)} />}
    </div>
  );
}
