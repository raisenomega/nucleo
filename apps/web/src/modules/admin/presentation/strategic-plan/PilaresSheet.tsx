import { useState } from "react";
import { Plus, Megaphone } from "lucide-react";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { usePilarPlan } from "@admin/application/usePilarPlan.hook";
import { pilarMeta } from "./pilar.meta";
import { pilarContent } from "./pilar.content";
import { pilarCases } from "./pilar.cases";
import { pilarAdvice } from "./pilar.advice";
import type { PilarLabels } from "./pilar.labels";
import { PilarPyramid } from "./pilares/PilarPyramid";
import { PilarVerdict } from "./pilares/PilarVerdict";
import { PilarAdvice } from "./pilares/PilarAdvice";
import { PilarRule } from "./pilares/PilarRule";
import { PilarList } from "./pilares/PilarList";
import { PilarCases } from "./pilares/PilarCases";
import { PilaresEditModal } from "./PilaresEditModal";

// Hoja PILARES (primera): la pirámide de 7 pilares. Base de TODO — Equipo y Proceso cuelgan de aquí.
export function PilaresSheet({ L, en }: { L: PilarLabels; en: boolean }) {
  const { pilar: d, set, save, loading, saving } = usePilarPlan();
  const { can } = useModuleAccess();
  const [open, setOpen] = useState(false);
  const meta = pilarMeta(en); const C = pilarContent(en); const CS = pilarCases(en); const A = pilarAdvice(en);
  if (loading) return <div className="py-12 text-center text-sm text-muted-foreground">…</div>;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="font-display text-sm font-bold uppercase tracking-wide text-primary">{L.sheetTitle}</span>
          <p className="text-xs text-muted-foreground">{L.sheetTag}</p>
        </div>
        {can("settings", "edit") && (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">
            <Plus className="h-4 w-4" />{L.write}
          </button>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-4"><PilarPyramid d={d} meta={meta} /></div>
        <div className="space-y-3">
          <PilarVerdict d={d} L={L} C={C} />
          <PilarAdvice d={d} L={L} A={A} />
          <div className="flex items-start gap-2 rounded-xl border border-primary bg-primary/5 p-3">
            <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p className="text-sm font-bold text-foreground">{C.impact}</p>
          </div>
        </div>
      </div>
      <PilarRule L={L} C={C} />
      <PilarList d={d} meta={meta} L={L} />
      <PilarCases L={L} CS={CS} />
      {open && <PilaresEditModal data={d} meta={meta} set={set} save={save} saving={saving} L={L} onClose={() => setOpen(false)} />}
    </div>
  );
}
