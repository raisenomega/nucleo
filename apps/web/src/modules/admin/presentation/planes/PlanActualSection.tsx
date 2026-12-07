import { useI18n } from "@shared/i18n";
import { useAgentCenter } from "@cognition/application/useAgentCenter.hook";
import { supabaseAgentCatalogRepository } from "@cognition/infrastructure/supabase-agent-catalog.repository";
import { MESA_LABEL, MESA_LABEL_EN, type AgentMesa } from "@cognition/domain/agent-catalog.types";
import { useMySubscription } from "@admin/application/useMySubscription.hook";
import { UsageMonthStat } from "./UsageMonthStat";
import { MembershipBadge } from "./MembershipBadge";
import { PlanLadder } from "./PlanLadder";
import { AGENT_PACKS } from "./packs.data";

// Mi suscripción (SOLO LECTURA, identidad núcleo): panel informativo. Plan base en secuencia + estado de
// membresía + pack activo + agentes activos (entitlements reales) + consumo del mes. El cobro real y el
// método de pago llegan al conectar Stripe. Degrada con gracia si la migración de suscripción no está.
export function PlanActualSection() {
  const { locale } = useI18n();
  const en = locale === "en";
  const { agents, active, loading } = useAgentCenter(supabaseAgentCatalogRepository);
  const { sub } = useMySubscription();
  const mine = agents.filter((a) => active.has(a.code));
  const total = mine.reduce((s, a) => s + a.pricingMonthly, 0);
  const label = (m: AgentMesa) => (en ? MESA_LABEL_EN : MESA_LABEL)[m];
  const pack = sub?.packCode ? AGENT_PACKS.find((p) => p.sku === sub.packCode) : null;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-neutral-900">{en ? "My subscription" : "Mi suscripción"}<span className="text-amber-500">.</span></h2>
        {sub && <MembershipBadge status={sub.status} />}
      </div>
      <PlanLadder planBase={sub?.planBase ?? null} />
      {pack && (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-neutral-50 px-5 py-3 ring-1 ring-neutral-200">
          <span className="text-sm text-neutral-600">{en ? "Active agent pack" : "Pack de agentes activo"}</span>
          <span className="text-sm font-bold text-neutral-900">{pack.name} · ${pack.price}/mes</span>
        </div>
      )}
      <UsageMonthStat />
      <p className="mt-6 text-sm font-bold text-neutral-500">{en ? "Active agents" : "Agentes activos"}</p>
      {loading
        ? <p className="mt-2 text-sm text-neutral-500">{en ? "Loading…" : "Cargando…"}</p>
        : mine.length === 0
          ? <div className="mt-2 rounded-2xl bg-neutral-50 p-10 text-center ring-1 ring-neutral-200"><p className="text-sm font-bold text-neutral-800">{en ? "No active agents yet" : "Aún sin agentes activos"}</p></div>
          : <>
              <ul className="mt-2 divide-y rounded-2xl ring-1 ring-neutral-200">
                {mine.map((a) => (
                  <li key={a.code} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-neutral-900">{en ? a.nameEn : a.name}</p>
                      <p className="truncate text-xs text-neutral-500">{label(a.mesa)}</p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-neutral-900">${a.pricingMonthly}<span className="text-xs font-normal text-neutral-400">/mes</span></p>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between px-5">
                <span className="text-sm font-bold text-neutral-500">{en ? "Agents subtotal" : "Subtotal agentes"}</span>
                <span className="text-lg font-bold text-neutral-900">${total}<span className="text-xs font-normal text-neutral-400">/mes</span></span>
              </div>
            </>}
      <p className="mt-6 text-xs text-neutral-400">{en ? "Payment method and billing appear once payment is connected." : "El método de pago y la facturación aparecen cuando se conecte el pago."}</p>
    </div>
  );
}
