import type { PlanLabels } from "../plan.labels";

export function FieldHead({ L, label, hint }: { L: PlanLabels; label: keyof PlanLabels; hint?: keyof PlanLabels }) {
  return (
    <div className="mb-1 leading-tight">
      <span className="font-display text-xs font-bold text-foreground">{L[label]}</span>
      {hint && <span className="ml-1.5 text-[11px] text-muted-foreground">{L[hint]}</span>}
    </div>
  );
}
