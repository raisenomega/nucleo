import { useState } from "react";
import { X, Check } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import type { PlanLabels } from "./plan.labels";
import type { EquipoData } from "./plan.types";
import { EQUIPO_SCHEMA } from "./plan.schema";
import { EditField } from "./edit/EditField";

// Modal "Escribir": TODAS las casillas de la hoja Equipo. Teclear refleja en vivo abajo; Guardar (o Enter en una
// línea) persiste en BD. El contenido lo llena el CEO; rige a agentes y humanos.
export function EquipoEditModal({ e, patch, save, saving, L, onClose }: {
  e: EquipoData; patch: (p: Partial<EquipoData>) => void; save: () => Promise<boolean>; saving: boolean; L: PlanLabels; onClose: () => void;
}) {
  const [ok, setOk] = useState(false);
  const onSave = () => { void save().then((r) => { if (r) { setOk(true); setTimeout(() => setOk(false), 1500); } }); };
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-4xl">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <h2 className="font-display text-base font-bold text-foreground">{L.editTitle}</h2>
        <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded-md p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
      </header>
      <div className="space-y-5 p-4">
        {EQUIPO_SCHEMA.map((sec) => (
          <section key={sec.title}>
            <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-wide text-primary">{L[sec.title]}</h3>
            <div className="grid gap-3 md:grid-cols-2">
              {sec.fields.map((f) => <EditField key={f.key} field={f} e={e} patch={patch} L={L} onEnter={onSave} />)}
            </div>
          </section>
        ))}
      </div>
      <footer className="sticky bottom-0 z-10 flex items-center justify-end gap-3 border-t border-border bg-card px-4 py-3">
        {ok && <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-600"><Check className="h-4 w-4" />{L.saved}</span>}
        <button type="button" onClick={onSave} disabled={saving} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60">{L.save}</button>
      </footer>
    </ScreenModal>
  );
}
