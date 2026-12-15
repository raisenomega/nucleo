import { Check, X } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useI18n } from "@shared/i18n";
import { PLANES_COPY } from "./planes.copy";
import type { BasePlan } from "./planes.base";

export type PlanRelation = "current" | "upgrade" | "downgrade";

// Popup al tocar una card del PlanLadder. Checkmarks de features + botón HONESTO según el plan activo:
// Plan actual (deshabilitado) / Actualizar (upgrade, ámbar) / Bajar (downgrade). Identidad núcleo. Sin Stripe.
export function PlanDetailModal({ plan, relation, onClose, onAction }: {
  plan: BasePlan; relation: PlanRelation; onClose: () => void; onAction: () => void;
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const c = PLANES_COPY[locale];
  const cta = relation === "current" ? (en ? "Current plan" : "Plan actual")
    : relation === "upgrade" ? (en ? "Upgrade to this plan" : "Actualizar a este plan")
    : (en ? "Downgrade to this plan" : "Bajar a este plan");
  const cls = relation === "current" ? "cursor-default bg-neutral-100 text-neutral-500"
    : relation === "upgrade" ? "bg-amber-500 text-white hover:bg-amber-600"
    : "bg-neutral-900 text-white hover:bg-neutral-800";
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-md">
      <div className="flex items-start justify-between gap-4 border-b border-border p-5">
        <div>
          <h3 className="font-display text-xl font-bold text-foreground">{plan.name}<span className="text-amber-500">.</span></h3>
          <p className="text-sm text-muted-foreground">${plan.price}{c.perMonth} · {plan.tagline}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={en ? "Close" : "Cerrar"} className="rounded p-1 text-muted-foreground hover:bg-muted"><X className="h-5 w-5" /></button>
      </div>
      <div className="p-5">
        <ul className="space-y-2">
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm text-neutral-700">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" /><span>{f}</span>
            </li>
          ))}
        </ul>
        <button type="button" disabled={relation === "current"} onClick={onAction} className={`mt-6 w-full rounded-lg px-4 py-3 text-sm font-bold ${cls}`}>{cta}</button>
      </div>
    </ScreenModal>
  );
}
