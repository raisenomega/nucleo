import { useState } from "react";
import { X, Check } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { PILAR_KEYS, type PilarData, type PilarKey, type Pilar } from "./pilar.types";
import type { PilarLabels } from "./pilar.labels";
import type { PMeta } from "./pilar.meta";
import { PilarField } from "./pilares/PilarField";

// Modal "Escribir" de Pilares: los 7 pilares (texto 3000 + coherencia). Teclear/evaluar refleja en vivo en la pirámide.
export function PilaresEditModal({ data, meta, set, save, saving, L, onClose }: {
  data: PilarData; meta: Record<PilarKey, PMeta>; set: (k: PilarKey, p: Partial<Pilar>) => void; save: () => Promise<boolean>; saving: boolean; L: PilarLabels; onClose: () => void;
}) {
  const [ok, setOk] = useState(false);
  const onSave = () => { void save().then((r) => { if (r) { setOk(true); setTimeout(() => setOk(false), 1500); } }); };
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-4xl">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <h2 className="font-display text-base font-bold text-foreground">{L.editTitle}</h2>
        <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded-md p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
      </header>
      <div className="space-y-3 p-4">
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wide text-primary">{L.assignTitle}</h3>
          <p className="text-xs text-muted-foreground">{L.estHint}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {PILAR_KEYS.map((k) => (
            <PilarField key={k} meta={meta[k]} pilar={data[k]} L={L}
              onText={(v) => set(k, { text: v })} onEst={(e) => set(k, { est: e })} />
          ))}
        </div>
      </div>
      <footer className="sticky bottom-0 z-10 flex items-center justify-end gap-3 border-t border-border bg-card px-4 py-3">
        {ok && <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-600"><Check className="h-4 w-4" />{L.saved}</span>}
        <button type="button" onClick={onSave} disabled={saving} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60">{L.save}</button>
      </footer>
    </ScreenModal>
  );
}
