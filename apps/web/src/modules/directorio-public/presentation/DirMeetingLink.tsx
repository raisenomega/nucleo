import { Video } from "lucide-react";

// DIR-R37f · Campo de link de reunión + botón Generar (Jitsi: sala aleatoria, cliente puro, sin API).
// DIR-R37i · Con startLabel, un link ya generado queda FIJO con botón "Iniciar/Unirse" (abre pestaña); readOnly lo sella.
const base = "meet.jit.si";
const gen = () => {
  const r = (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 14);
  return `https://${base}/nucleo-${r}`;
};
const btn = "inline-flex shrink-0 items-center gap-1 rounded-md px-3 py-1.5 text-xs font-bold";

export function DirMeetingLink({ value, onChange, label, genLabel, startLabel, regenLabel, readOnly, emptyLabel }: {
  value: string; onChange: (v: string) => void; label: string; genLabel: string;
  startLabel?: string; regenLabel?: string; readOnly?: boolean; emptyLabel?: string;
}) {
  const fld = "w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground";
  // Modo fijo: con startLabel, el link generado (o el campo sellado) se muestra fijo, no como input editable.
  if (startLabel && (value || readOnly)) {
    return (
      <div className="block text-xs text-muted-foreground">{label}
        {value ? (
          <div className="mt-1 flex items-center gap-2">
            <span className="flex-1 truncate rounded-md border border-border bg-secondary px-2 py-1.5 text-sm text-foreground">{value}</span>
            <a href={value} target="_blank" rel="noopener noreferrer" className={`${btn} bg-primary text-primary-foreground hover:opacity-90`}><Video className="h-4 w-4" />{startLabel}</a>
            {!readOnly && regenLabel && <button type="button" onClick={() => onChange(gen())} className={`${btn} bg-secondary text-foreground hover:bg-background`}>{regenLabel}</button>}
          </div>
        ) : <p className="mt-1 text-sm text-muted-foreground">{emptyLabel ?? "—"}</p>}
      </div>
    );
  }
  return (
    <label className="block text-xs text-muted-foreground">{label}
      <div className="mt-1 flex gap-2">
        <input type="url" inputMode="url" value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://meet.jit.si/…" className={fld} />
        <button type="button" onClick={() => onChange(gen())} className={`${btn} bg-secondary text-foreground hover:bg-background`}><Video className="h-4 w-4" />{genLabel}</button>
      </div>
    </label>
  );
}
