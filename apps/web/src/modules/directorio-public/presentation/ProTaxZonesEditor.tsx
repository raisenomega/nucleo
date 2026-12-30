import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { ProOnboardingInput } from "@shared/directorio/professional.types";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

const fld = "w-full rounded-lg bg-secondary p-2 text-sm text-foreground";
const lbl = "text-xs font-bold text-muted-foreground";
type Set = <K extends keyof ProOnboardingInput>(k: K, v: ProOnboardingInput[K]) => void;

// DIR-R23a · Campos extra SOLO en Editar perfil (no en el registro): Tax ID (PRIVADO, nunca en la ficha pública)
// + zonas/pueblos múltiples (chips). Controlado por el form del editor; persiste con el único "Guardar cambios".
export function ProTaxZonesEditor({ form, set, c }: { form: ProOnboardingInput; set: Set; c: ProPortalCopy }) {
  const [town, setTown] = useState("");
  const zones = form.coverageZones;
  const addZone = () => {
    const t = town.trim();
    if (t && !zones.includes(t)) set("coverageZones", [...zones, t]);
    setTown("");
  };
  return (
    <div className="space-y-3 rounded-lg bg-secondary/40 p-3">
      <label className="block space-y-1"><span className={lbl}>{c.taxId}</span>
        <input value={form.taxId} onChange={(e) => set("taxId", e.target.value)} placeholder={c.taxIdPh} className={fld} /></label>
      <div className="space-y-1">
        <span className={lbl}>{c.zones}</span>
        <div className="flex gap-2">
          <input value={town} onChange={(e) => setTown(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addZone(); } }} placeholder={c.zonesPh} className={fld} />
          <button type="button" onClick={addZone} aria-label={c.zones} className="shrink-0 rounded-lg bg-primary px-3 text-primary-foreground"><Plus className="h-4 w-4" /></button>
        </div>
        {zones.length > 0 ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {zones.map((z) => (
              <span key={z} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs text-foreground">{z}
                <button type="button" onClick={() => set("coverageZones", zones.filter((x) => x !== z))} aria-label={c.zoneRemove}><X className="h-3 w-3" /></button></span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
