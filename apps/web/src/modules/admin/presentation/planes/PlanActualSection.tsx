import { useI18n } from "@shared/i18n";
import { useAgentCenter } from "@cognition/application/useAgentCenter.hook";
import { supabaseAgentCatalogRepository } from "@cognition/infrastructure/supabase-agent-catalog.repository";
import { useMySubscription } from "@admin/application/useMySubscription.hook";
import { UsageMonthStat } from "./UsageMonthStat";
import { MembershipBadge } from "./MembershipBadge";
import { PlanLadder } from "./PlanLadder";
import { KpiGrid } from "./KpiGrid";
import { AGENT_PACKS } from "./packs.data";
import { PLANS } from "./planes.data";

// Mi suscripción (SOLO LECTURA, identidad núcleo): panel informativo. Plan base en secuencia + estado +
// pack + agentes activos + consumo del mes. En cuentas 'platform' (cubiertas por la plataforma núcleo:
// Z Ramos, wudy.site) se ocultan upsell/cobro/subtotal — solo info. Degrada con gracia sin fila.
export function PlanActualSection() {
  const { locale } = useI18n();
  const en = locale === "en";
  const { agents, active } = useAgentCenter(supabaseAgentCatalogRepository);
  const { sub } = useMySubscription();
  const mine = agents.filter((a) => active.has(a.code));
  const pack = sub?.packCode ? AGENT_PACKS.find((p) => p.sku === sub.packCode) : null;
  const platform = sub?.status === "platform";
  const planName = platform
    ? (en ? "Platform" : "Plataforma")
    : (PLANS.find((p) => p.sku === sub?.planBase)?.name ?? "—");
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-neutral-900">{en ? "My subscription" : "Mi suscripción"}<span className="text-amber-500">.</span></h2>
        {sub && <MembershipBadge status={sub.status} />}
      </div>
      {platform
        ? <p className="mt-4 rounded-2xl bg-neutral-50 px-5 py-4 text-sm text-neutral-600 ring-1 ring-neutral-200">{en ? "Your account is covered by the núcleo platform — no charges." : "Tu cuenta está cubierta por la plataforma núcleo — sin cargos."}</p>
        : <PlanLadder planBase={sub?.planBase ?? null} />}
      {pack && (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-neutral-50 px-5 py-3 ring-1 ring-neutral-200">
          <span className="text-sm text-neutral-600">{en ? "Active agent pack" : "Pack de agentes activo"}</span>
          <span className="text-sm font-bold text-neutral-900">{pack.name} · ${pack.price}/mes</span>
        </div>
      )}
      <KpiGrid agentCount={mine.length} status={sub?.status ?? "active"} planName={planName} />
      <UsageMonthStat />
      {!platform && <p className="mt-6 text-xs text-neutral-400">{en ? "Payment method and billing appear once payment is connected." : "El método de pago y la facturación aparecen cuando se conecte el pago."}</p>}
    </div>
  );
}
