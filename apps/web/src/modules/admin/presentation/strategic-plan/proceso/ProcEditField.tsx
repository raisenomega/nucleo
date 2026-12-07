import type { ProcesoData } from "../proceso.types";
import type { ProcLabels } from "../proceso.labels";
import type { Field } from "../proceso.schema";
import { TextField } from "../fields/TextField";
import { LinesField } from "../fields/LinesField";
import { DuoField } from "../fields/DuoField";
import { SemField } from "../fields/SemField";

// Despacha un campo del esquema de Proceso al input value-based correcto, resolviendo labels y value/onChange.
export function ProcEditField({ field, data, patch, L, onEnter }: {
  field: Field; data: ProcesoData; patch: (p: Partial<ProcesoData>) => void; L: ProcLabels; onEnter: () => void;
}) {
  const title = L[field.label];
  const hint = field.hint ? L[field.hint] : undefined;
  if (field.kind === "text")
    return <TextField title={title} hint={hint} lines={field.lines} value={data[field.key]} onChange={(v) => patch({ [field.key]: v } as Partial<ProcesoData>)} />;
  if (field.kind === "list")
    return <LinesField title={title} hint={hint} values={data[field.key]} onChange={(v) => patch({ [field.key]: v } as Partial<ProcesoData>)} onEnter={onEnter} addLabel={L.addRow} removeLabel={L.removeRow} />;
  if (field.kind === "duo")
    return <DuoField title={title} hint={hint} bTitle={L[field.bLabel]} rows={data[field.key]} onChange={(r) => patch({ [field.key]: r } as Partial<ProcesoData>)} onEnter={onEnter} addLabel={L.addRow} removeLabel={L.removeRow} />;
  return <SemField title={title} hint={hint} tip={L.semaforoTip} rows={data[field.key]} onChange={(r) => patch({ [field.key]: r } as Partial<ProcesoData>)} onEnter={onEnter} addLabel={L.addRow} removeLabel={L.removeRow} sevLabel={L.severity} />;
}
