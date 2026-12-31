import { useState } from "react";
import { DAY_KEYS, type TimeRange } from "@shared/directorio/directorio-agenda";
import { useProAgendaSettings } from "./useProAgendaSettings.hook";
import { ProDayRow } from "./ProDayRow";
import type { DirAgendaCopy } from "@directorio-public/data/directorio-agenda.copy";

// DIR-R37a · Disponibilidad: timezone + buffer + horario semanal (7 días) con guardado propio.
export function ProWeeklyEditor({ c }: { c: DirAgendaCopy }) {
  const a = useProAgendaSettings();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<"ok" | "err" | null>(null);
  const onDay = (day: string, ranges: TimeRange[]) => a.setSchedule({ ...a.schedule, [day]: ranges });
  const onSave = async () => {
    setBusy(true); setMsg(null);
    const err = await a.save();
    setBusy(false); setMsg(err ? "err" : "ok");
  };
  if (!a.loaded) return <p className="text-sm text-muted-foreground">…</p>;
  const inp = "rounded-md border border-border bg-background px-2 py-1 text-sm text-foreground";
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{c.schedIntro}</p>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm text-foreground">{c.tz}
          <input value={a.timezone} onChange={(e) => a.setTimezone(e.target.value)} className={`ml-2 ${inp}`} />
        </label>
        <label className="text-sm text-foreground">{c.buffer}
          <input type="number" min={0} max={240} value={a.buffer} onChange={(e) => a.setBuffer(Number(e.target.value))} className={`ml-2 w-20 ${inp}`} />
        </label>
      </div>
      <div className="space-y-2">
        {DAY_KEYS.map((d) => <ProDayRow key={d} label={c.days[d]} ranges={a.schedule[d] ?? []} c={c} onChange={(r) => onDay(d, r)} />)}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={onSave} disabled={busy}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60">{c.save}</button>
        {msg === "ok" && <span className="text-xs font-medium text-emerald-600">{c.saved}</span>}
        {msg === "err" && <span className="text-xs font-medium text-red-600">{c.savedErr}</span>}
      </div>
    </div>
  );
}
