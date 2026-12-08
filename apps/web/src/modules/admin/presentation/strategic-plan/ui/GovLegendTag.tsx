import { useState } from "react";
import { X, ScrollText } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import type { PlanLabels } from "../plan.labels";

// Etiqueta [ Ley ] tras el tagline: al clic o al pasar el cursor abre un modal informativo con la ley de
// gobernanza del plan. Reemplaza el párrafo siempre visible → header más limpio, menos ruido.
export function GovLegendTag({ L }: { L: PlanLabels }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} onMouseEnter={() => setOpen(true)}
        className="mt-1 inline-flex items-center gap-1 rounded-md border border-primary px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-primary">
        <ScrollText className="h-3.5 w-3.5" />{L.govTag}
      </button>
      {open && (
        <ScreenModal onClose={() => setOpen(false)} widthClass="md:max-w-lg">
          <div className="flex items-start justify-between gap-3 border-b border-border p-4">
            <span className="font-display text-base font-bold text-foreground">{L.govTitle}</span>
            <button type="button" onClick={() => setOpen(false)} aria-label={L.close} className="shrink-0 text-muted-foreground hover:text-foreground">
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="p-4 text-sm leading-relaxed text-foreground">{L.govLegend}</p>
        </ScreenModal>
      )}
    </>
  );
}
