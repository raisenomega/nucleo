import { Info } from "lucide-react";
import type { FieldDef } from "../destino.fields";
import type { DestinoData } from "../destino.types";
import type { DestinoLabels } from "../destino.labels";
import { FieldRow } from "./FieldRow";

// Pestaña Llenar: cada input se habilita solo si su bloque fue marcado en Lectura (entendí/no entendí).
export function LlenarView({ fields, data, onField, L }: {
  fields: FieldDef[]; data: DestinoData; onField: (k: string, v: string) => void; L: DestinoLabels;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2 rounded-lg border border-border bg-primary/5 p-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-[13px] text-foreground">{L.persist}</p>
      </div>
      {fields.map((f) => (
        <FieldRow key={f.key} f={f} value={data.fields[f.key] ?? ""} unlocked={data.reads[f.block] !== ""} onChange={(v) => onField(f.key, v)} L={L} />
      ))}
    </div>
  );
}
