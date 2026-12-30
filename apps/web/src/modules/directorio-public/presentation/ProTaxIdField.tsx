import type { ProOnboardingInput } from "@shared/directorio/professional.types";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

const fld = "w-full rounded-lg bg-secondary p-2 text-sm text-foreground";
const lbl = "text-xs font-bold text-muted-foreground";
type Set = <K extends keyof ProOnboardingInput>(k: K, v: ProOnboardingInput[K]) => void;

// DIR-R23a/R23c · Campo extra SOLO en Editar perfil (no en el registro): Tax ID (PRIVADO, nunca en la ficha
// pública). Las zonas/pueblos se listan en el campo "Zona de cobertura" (coma), no como campo aparte.
export function ProTaxIdField({ form, set, c }: { form: ProOnboardingInput; set: Set; c: ProPortalCopy }) {
  return (
    <div className="space-y-3 rounded-lg bg-secondary/40 p-3">
      <label className="block space-y-1"><span className={lbl}>{c.taxId}</span>
        <input value={form.taxId} onChange={(e) => set("taxId", e.target.value)} placeholder={c.taxIdPh} className={fld} /></label>
    </div>
  );
}
