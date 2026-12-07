import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check, ArrowUp } from "lucide-react";
import { PLANS } from "./planes.data";
import { PlanDetailModal, type PlanRelation } from "./PlanDetailModal";

// Secuencia de planes base (Starter→Pro→Enterprise). Marca el activo; cada card abre un popup con detalle +
// acción honesta (upgrade/downgrade/actual). Upsell + downgrade bajo la secuencia. Sin Stripe: abre checkout.
export function PlanLadder({ planBase }: { planBase: string | null }) {
  const navigate = useNavigate();
  const idx = PLANS.findIndex((p) => p.sku === planBase);
  const go = (sku: string) => void navigate({ to: "/planes/checkout", search: { sku } });
  const next = idx >= 0 && idx < PLANS.length - 1 ? PLANS[idx + 1] : null;
  const prev = idx > 0 ? PLANS[idx - 1] : null;
  const [sel, setSel] = useState<number | null>(null);
  const relOf = (i: number): PlanRelation => (i === idx ? "current" : i > idx ? "upgrade" : "downgrade");
  return (
    <div>
      <div className="flex items-stretch gap-2">
        {PLANS.map((p, i) => (
          <button type="button" key={p.sku} onClick={() => setSel(i)} className={`flex-1 rounded-xl p-4 text-center transition hover:ring-amber-400 ${i === idx ? "bg-amber-50 ring-2 ring-amber-500" : "bg-neutral-50 ring-1 ring-neutral-200"}`}>
            <p className={`text-sm font-bold ${i === idx ? "text-amber-700" : "text-neutral-500"}`}>{p.name}</p>
            <p className="mt-1 text-xs text-neutral-500">${p.price}/mes</p>
            {i === idx && <Check className="mx-auto mt-2 h-4 w-4 text-amber-600" />}
          </button>
        ))}
      </div>
      {idx < 0 && <p className="mt-3 text-sm text-neutral-500">Aún no tienes un plan base asignado.</p>}
      {next && (
        <button type="button" onClick={() => go(next.sku)} className="mt-4 flex w-full items-center gap-2 rounded-lg bg-neutral-900 px-4 py-3 text-left text-sm text-white">
          <ArrowUp className="h-4 w-4 shrink-0 text-amber-400" />
          <span className="flex-1"><span className="font-bold">Lleva tu negocio al {next.name}.</span> {next.tagline} Desbloquea la máxima potencia de núcleo.</span>
          <span className="shrink-0 rounded-md bg-amber-400 px-3 py-1 font-bold text-neutral-900">Mejorar</span>
        </button>
      )}
      {prev && (
        <button type="button" onClick={() => go(prev.sku)} className="mt-2 text-xs text-neutral-400 hover:text-neutral-600">
          ¿Necesitas menos? Puedes bajar a {prev.name} cuando quieras.
        </button>
      )}
      {sel !== null && PLANS[sel] && (
        <PlanDetailModal plan={PLANS[sel]} relation={relOf(sel)} onClose={() => setSel(null)} onAction={() => { go(PLANS[sel]!.sku); setSel(null); }} />
      )}
    </div>
  );
}
