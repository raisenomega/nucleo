import type { useProAvailability } from "@directorio-public/presentation/useProAvailability.hook";
import { DIR_AVAIL_COPY } from "@directorio-public/data/directorio-availability.copy";
import type { DirLang } from "@directorio-public/data/copy";

const HOURS = ["lun_vie", "fines_semana", "noches", "24_7", "emergencias"] as const;
const STATUS = ["disponible", "ocupado", "no_disponible"] as const;
const fld = "w-full rounded-lg bg-secondary p-2 text-sm text-foreground";

// DIR-R19/R27 · Disponibilidad del pro: estado + nota + franjas (chips). Presentacional/controlado: el estado y
// el guardado viven en el editor (único botón "Guardar cambios"); aquí solo controles.
export function ProAvailabilityEditor({ lang, avail }: { lang: DirLang; avail: ReturnType<typeof useProAvailability> }) {
  const c = DIR_AVAIL_COPY[lang];
  const { status, note, hours, setStatus, setNote, toggleHour } = avail;
  return (
    <div className="space-y-2 rounded-lg bg-secondary/40 p-3">
      <h3 className="text-sm font-bold text-foreground">{c.title}</h3>
      <select value={status} onChange={(e) => setStatus(e.target.value)} className={fld}>
        {STATUS.map((s) => <option key={s} value={s}>{c.status[s]}</option>)}
      </select>
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={c.note} className={fld} />
      <div className="flex flex-wrap gap-2">
        {HOURS.map((h) => (
          <button key={h} type="button" onClick={() => toggleHour(h)}
            className={`rounded-full px-3 py-1 text-xs font-bold ${hours.includes(h) ? "bg-primary text-primary-foreground" : "border border-border text-foreground"}`}>{c.hours[h]}</button>
        ))}
      </div>
    </div>
  );
}
