import { Lock } from "lucide-react";
import { TextField } from "../fields/TextField";
import { MAX_DESTINO } from "../destino.types";
import type { FieldDef } from "../destino.fields";
import type { DestinoLabels } from "../destino.labels";

// Un input del Llenado: muestra su guía de referencia y a qué campo OPSP alimenta. Bloqueado hasta marcar la lectura.
export function FieldRow({ f, value, unlocked, onChange, L }: {
  f: FieldDef; value: string; unlocked: boolean; onChange: (v: string) => void; L: DestinoLabels;
}) {
  if (!unlocked) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-secondary/40 p-3 text-sm text-muted-foreground">
        <Lock className="h-4 w-4 shrink-0" /><span><span className="font-bold text-foreground">{f.label}</span> · {L.locked}</span>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-border p-3">
      <TextField title={f.label} hint={f.guide} lines={3} maxLen={MAX_DESTINO} value={value} onChange={onChange} />
      <div className="mt-1 text-[11px] font-bold text-primary">{L.feeds}: {f.opsp}</div>
    </div>
  );
}
