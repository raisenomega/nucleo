import type { EquipoData } from "../plan.types";
import { MAX_LEN } from "../plan.types";
import type { PlanLabels } from "../plan.labels";
import type { StrKey } from "../plan.schema";
import { FieldHead } from "./FieldHead";
import { INPUT } from "./field.ui";

// Casilla de texto larga (capacidad 10k, redimensionable). Teclear refleja en vivo abajo.
export function TextInput({ k, label, hint, lines, e, patch, L }: {
  k: StrKey; label: keyof PlanLabels; hint?: keyof PlanLabels; lines?: number;
  e: EquipoData; patch: (p: Partial<EquipoData>) => void; L: PlanLabels;
}) {
  return (
    <label className="block">
      <FieldHead L={L} label={label} hint={hint} />
      <textarea rows={lines ?? 3} maxLength={MAX_LEN} value={e[k]}
        onChange={(ev) => patch({ [k]: ev.target.value } as Partial<EquipoData>)} className={`${INPUT} min-h-20 resize-y`} />
    </label>
  );
}
