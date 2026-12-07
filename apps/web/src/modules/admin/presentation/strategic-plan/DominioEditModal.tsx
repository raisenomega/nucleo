import { useState } from "react";
import { X, Check } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { TextField } from "./fields/TextField";
import type { DomLabels } from "./dominio.labels";
import type { DomContent } from "./dominio.content";
import type { DominioData, Rol, Variable } from "./dominio.types";
import { RolPicker } from "./dominio/RolPicker";

// Modal "Escribir" de Dominio: roles (3 variables) + 4 preguntas + reflexión. Todo refleja en vivo en el triángulo.
export function DominioEditModal({ data, patch, save, saving, L, C, onClose }: {
  data: DominioData; patch: (p: Partial<DominioData>) => void; save: () => Promise<boolean>; saving: boolean; L: DomLabels; C: DomContent; onClose: () => void;
}) {
  const [ok, setOk] = useState(false);
  const onSave = () => { void save().then((r) => { if (r) { setOk(true); setTimeout(() => setOk(false), 1500); } }); };
  const disc: Record<Variable, string> = { precio: L.precioDisc, calidad: L.calidadDisc, servicio: L.servicioDisc };
  const name: Record<Variable, string> = { precio: L.precio, calidad: L.calidad, servicio: L.servicio };
  const vars: Variable[] = ["precio", "calidad", "servicio"];
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-5xl">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <h2 className="font-display text-base font-bold text-foreground">{L.editTitle}</h2>
        <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded-md p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
      </header>
      <div className="space-y-5 p-4">
        <section>
          <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-wide text-primary">{L.assignTitle}</h3>
          <div className="grid gap-3 md:grid-cols-3">
            {vars.map((v) => (
              <RolPicker key={v} label={name[v]} disc={disc[v]} value={data[v]} L={L}
                help={data[v] === "sin" ? L.assignHint : C.rolHelp[data[v] as Exclude<Rol, "sin">]}
                onChange={(r) => patch({ [v]: r } as Partial<DominioData>)} />
            ))}
          </div>
        </section>
        <section>
          <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-wide text-primary">{L.qTitle}</h3>
          <div className="grid gap-3 md:grid-cols-2">
            <TextField title={L.qMejor} lines={2} maxLen={5000} value={data.mejorEn} onChange={(v) => patch({ mejorEn: v })} />
            <TextField title={L.qBueno} lines={2} maxLen={5000} value={data.buenoEn} onChange={(v) => patch({ buenoEn: v })} />
            <TextField title={L.qSacrificar} lines={2} maxLen={5000} value={data.sacrificas} onChange={(v) => patch({ sacrificas: v })} />
            <TextField title={L.qDefine} lines={2} maxLen={5000} value={data.defineNegocio} onChange={(v) => patch({ defineNegocio: v })} />
          </div>
        </section>
        <section>
          <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-wide text-primary">{L.reflexTitle}</h3>
          <div className="grid gap-3 md:grid-cols-2">
            <TextField title={L.aprendi} hint={L.aprendiHint} lines={3} maxLen={5000} value={data.aprendi} onChange={(v) => patch({ aprendi: v })} />
            <TextField title={L.enfoque} hint={L.enfoqueHint} lines={3} maxLen={5000} value={data.enfoque} onChange={(v) => patch({ enfoque: v })} />
          </div>
        </section>
      </div>
      <footer className="sticky bottom-0 z-10 flex items-center justify-end gap-3 border-t border-border bg-card px-4 py-3">
        {ok && <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-600"><Check className="h-4 w-4" />{L.saved}</span>}
        <button type="button" onClick={onSave} disabled={saving} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60">{L.save}</button>
      </footer>
    </ScreenModal>
  );
}
