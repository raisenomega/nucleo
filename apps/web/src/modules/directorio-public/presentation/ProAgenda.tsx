import { useState } from "react";
import { Calendar } from "lucide-react";
import { ProAvailabilityEditor } from "./ProAvailabilityEditor";
import { useProAvailability } from "./useProAvailability.hook";
import { DIR_AVAIL_COPY } from "@directorio-public/data/directorio-availability.copy";
import type { DirLang } from "@directorio-public/data/copy";

// DIR-R29 · Pestaña Agenda del panel del pro: su disponibilidad (estado + nota + franjas de R19) editable con
// guardado propio (fuera del "Guardar cambios" del perfil). Reusa useProAvailability + ProAvailabilityEditor.
export function ProAgenda({ lang }: { lang: DirLang }) {
  const c = DIR_AVAIL_COPY[lang];
  const avail = useProAvailability();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<"ok" | "err" | null>(null);
  const onSave = async () => {
    setBusy(true); setMsg(null);
    const err = await avail.save();
    setBusy(false); setMsg(err ? "err" : "ok");
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Calendar className="h-5 w-5 text-primary" />
        <h2 className="font-display text-lg font-bold text-foreground">{c.title}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{c.agendaIntro}</p>
      <ProAvailabilityEditor lang={lang} avail={avail} />
      <div className="flex items-center gap-3">
        <button type="button" onClick={onSave} disabled={busy}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60">{c.save}</button>
        {msg === "ok" && <span className="text-xs font-medium text-emerald-600">{c.saved}</span>}
        {msg === "err" && <span className="text-xs font-medium text-red-600">{c.savedErr}</span>}
      </div>
    </div>
  );
}
