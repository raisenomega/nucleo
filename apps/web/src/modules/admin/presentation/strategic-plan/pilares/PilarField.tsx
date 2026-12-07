import { TextField } from "../fields/TextField";
import { EstPicker } from "./EstPicker";
import type { Est, Pilar } from "../pilar.types";
import type { PMeta } from "../pilar.meta";
import type { PilarLabels } from "../pilar.labels";

// Un pilar en el modal: texto (3000 chars, guiado por cadencia · pregunta) + autoevaluación de coherencia.
export function PilarField({ meta, pilar, onText, onEst, L }: {
  meta: PMeta; pilar: Pilar; onText: (v: string) => void; onEst: (e: Est) => void; L: PilarLabels;
}) {
  return (
    <div className="rounded-lg border border-border p-3">
      <TextField title={meta.label} hint={`${meta.cadence} · ${meta.question}`} lines={2} maxLen={3000} value={pilar.text} onChange={onText} />
      <div className="mt-2"><EstPicker value={pilar.est} onChange={onEst} L={L} /></div>
    </div>
  );
}
