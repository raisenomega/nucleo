import { Info } from "lucide-react";
import { BLOCK_KEYS } from "../destino.types";
import type { FieldDef } from "../destino.fields";
import type { DestinoData } from "../destino.types";
import type { DestinoLabels } from "../destino.labels";
import { FieldRow } from "./FieldRow";

// Pestaña Llenar: inputs agrupados por bloque (ancla destino-<k> para los saltos de la línea de tiempo).
// Cada input se habilita solo si su bloque fue marcado en Lectura (entendí/no entendí). 3000 chars por input.
export function LlenarView({ fields, data, onField, L }: {
  fields: FieldDef[]; data: DestinoData; onField: (k: string, v: string) => void; L: DestinoLabels;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2 rounded-lg border border-border bg-primary/5 p-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-[13px] text-foreground">{L.persist}</p>
      </div>
      {BLOCK_KEYS.map((k) => {
        const defs = fields.filter((f) => f.block === k);
        if (defs.length === 0) return null;
        return (
          <div key={k} id={`destino-${k}`} className="scroll-mt-24 space-y-3">
            {defs.map((f) => (
              <FieldRow key={f.key} f={f} value={data.fields[f.key] ?? ""} unlocked={data.reads[k] !== ""} onChange={(v) => onField(f.key, v)} L={L} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
