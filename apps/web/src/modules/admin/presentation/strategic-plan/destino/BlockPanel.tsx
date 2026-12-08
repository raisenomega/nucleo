import { Info } from "lucide-react";
import type { Block } from "../destino.content";
import type { BlockKey, DestinoData, Mark } from "../destino.types";
import type { FieldDef } from "../destino.fields";
import type { DestinoLabels } from "../destino.labels";
import type { SubView } from "./SubChips";
import { BlockRead } from "./BlockRead";
import { FieldRow } from "./FieldRow";

// Una sola pantalla: el bloque ACTIVO (elegido en la línea de tiempo), en modo Lectura o Llenar.
export function BlockPanel({ k, block, fields, view, data, exampleLead, onMark, onField, L }: {
  k: BlockKey; block: Block | undefined; fields: FieldDef[]; view: SubView; data: DestinoData;
  exampleLead?: string | null; onMark: (m: Mark) => void; onField: (key: string, v: string) => void; L: DestinoLabels;
}) {
  if (!block) return <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">{L.soon}</div>;
  if (view === "lectura") return <BlockRead b={block} mark={data.reads[k]} onMark={onMark} exampleLead={exampleLead} L={L} />;
  const defs = fields.filter((f) => f.block === k);
  return (
    <div className="space-y-3">
      <h3 className="font-display text-base font-bold text-foreground">{block.title}</h3>
      <div className="flex items-start gap-2 rounded-lg border border-border bg-primary/5 p-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-[13px] text-foreground">{L.persist}</p>
      </div>
      {defs.map((f) => (
        <FieldRow key={f.key} f={f} value={data.fields[f.key] ?? ""} unlocked={data.reads[k] !== ""} onChange={(v) => onField(f.key, v)} L={L} />
      ))}
    </div>
  );
}
