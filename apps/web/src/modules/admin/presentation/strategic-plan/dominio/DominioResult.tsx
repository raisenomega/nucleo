import { useDominioPlan } from "@admin/application/useDominioPlan.hook";
import { domContent } from "../dominio.content";
import { domAdvice } from "../dominio.advice";
import { businessOf } from "../dominio.business";
import { domLabels } from "../dominio.labels";
import { DominioTriangle } from "./DominioTriangle";
import { VerdictPanel } from "./VerdictPanel";
import { AdvicePanel } from "./AdvicePanel";

// Resultado del Triángulo de Dominio en SOLO LECTURA, apilado (triángulo → veredicto → rumbo). Misma fuente
// que la hoja (clave 'dominio'); reutilizable para que los empleados lo vean en Proceso como dirección clara.
export function DominioResult({ en }: { en: boolean }) {
  const { dominio: d, loading } = useDominioPlan();
  if (loading) return <div className="py-6 text-center text-sm text-muted-foreground">…</div>;
  const C = domContent(en); const A = domAdvice(en); const B = businessOf(d, en); const L = domLabels(en);
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-border bg-card p-4"><DominioTriangle d={d} L={L} /></div>
      <VerdictPanel d={d} L={L} C={C} B={B} />
      <AdvicePanel d={d} L={L} A={A} />
    </div>
  );
}
