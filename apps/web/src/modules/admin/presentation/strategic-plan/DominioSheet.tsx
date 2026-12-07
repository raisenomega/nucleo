import { useState } from "react";
import { Plus } from "lucide-react";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useDominioPlan } from "@admin/application/useDominioPlan.hook";
import { domContent } from "./dominio.content";
import { domRefs } from "./dominio.refs";
import { domCases } from "./dominio.cases";
import { domAdvice } from "./dominio.advice";
import { businessOf } from "./dominio.business";
import type { DomLabels } from "./dominio.labels";
import { DominioTriangle } from "./dominio/DominioTriangle";
import { VerdictPanel } from "./dominio/VerdictPanel";
import { AdvicePanel } from "./dominio/AdvicePanel";
import { RuleLegend } from "./dominio/RuleLegend";
import { QuestionsCard } from "./dominio/QuestionsCard";
import { QuotesStrip } from "./dominio/QuotesStrip";
import { CasesGrid } from "./dominio/CasesGrid";
import { ReflectionBar } from "./dominio/ReflectionBar";
import { DominioEditModal } from "./DominioEditModal";

// Hoja VARIABLES DE DOMINIO: el triángulo estratégico, puntuado EN VIVO desde el modal. Rige a toda la empresa.
export function DominioSheet({ L, en }: { L: DomLabels; en: boolean }) {
  const { dominio: d, patch, save, loading, saving } = useDominioPlan();
  const { can } = useModuleAccess();
  const [open, setOpen] = useState(false);
  const C = domContent(en); const R = domRefs(en); const CS = domCases(en); const A = domAdvice(en); const B = businessOf(d, en);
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
        <div className="rounded-xl border border-border bg-card p-4"><DominioTriangle d={d} L={L} /></div>
        <div className="space-y-3">
          <VerdictPanel d={d} L={L} C={C} B={B} />
          <AdvicePanel d={d} L={L} A={A} />
        </div>
      </div>
      <RuleLegend L={L} C={C} />
      <QuestionsCard d={d} L={L} />
      <QuotesStrip L={L} R={R} />
      <CasesGrid L={L} CS={CS} />
      <ReflectionBar d={d} L={L} C={C} />
      {open && <DominioEditModal data={d} patch={patch} save={save} saving={saving} L={L} C={C} onClose={() => setOpen(false)} />}
    </div>
  );
}
