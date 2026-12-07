import type { EquipoData } from "../plan.types";
import type { PlanLabels } from "../plan.labels";
import type { Field } from "../plan.schema";
import { TextInput } from "./TextInput";
import { ListInput } from "./ListInput";
import { SemInput } from "./SemInput";

// Un campo del modal "Escribir": despacha según su tipo. Todo refleja en vivo; Enter en una línea → save.
export function EditField({ field, e, patch, L, onEnter }: {
  field: Field; e: EquipoData; L: PlanLabels; patch: (p: Partial<EquipoData>) => void; onEnter: () => void;
}) {
  if (field.kind === "text")
    return <TextInput k={field.key} label={field.label} hint={field.hint} lines={field.lines} e={e} patch={patch} L={L} />;
  if (field.kind === "list")
    return <ListInput k={field.key} label={field.label} hint={field.hint} e={e} patch={patch} L={L} onEnter={onEnter} />;
  return <SemInput k={field.key} label={field.label} hint={field.hint} e={e} patch={patch} L={L} onEnter={onEnter} />;
}
