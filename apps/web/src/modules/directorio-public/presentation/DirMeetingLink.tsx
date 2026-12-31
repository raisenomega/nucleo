import { Video } from "lucide-react";

// DIR-R37f · Campo de link de reunión + botón Generar (Jitsi: sala aleatoria, cliente puro, sin API).
// Calca MeetingLinkSection del tenant para paridad con el modal Nueva Cita de Operaciones.
const base = "meet.jit.si";
const gen = () => {
  const r = (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 14);
  return `https://${base}/nucleo-${r}`;
};

export function DirMeetingLink({ value, onChange, label, genLabel }: {
  value: string; onChange: (v: string) => void; label: string; genLabel: string;
}) {
  const fld = "w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground";
  return (
    <label className="block text-xs text-muted-foreground">{label}
      <div className="mt-1 flex gap-2">
        <input type="url" inputMode="url" value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://meet.jit.si/…" className={fld} />
        <button type="button" onClick={() => onChange(gen())} className="inline-flex shrink-0 items-center gap-1 rounded-md bg-secondary px-3 text-xs font-bold text-foreground hover:bg-background">
          <Video className="h-4 w-4" />{genLabel}
        </button>
      </div>
    </label>
  );
}
