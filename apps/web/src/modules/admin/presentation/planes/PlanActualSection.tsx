import { useI18n } from "@shared/i18n";
import { useAgentCenter } from "@cognition/application/useAgentCenter.hook";
import { supabaseAgentCatalogRepository } from "@cognition/infrastructure/supabase-agent-catalog.repository";
import { useMySubscription, type MembershipStatus } from "@admin/application/useMySubscription.hook";
import { UsageMonthStat } from "./UsageMonthStat";
import { MembershipBadge } from "./MembershipBadge";
import { PlanLadder } from "./PlanLadder";
import { KpiGrid } from "./KpiGrid";
import { UsageDailyChart } from "./UsageDailyChart";
import { UsageByAgentChart } from "./UsageByAgentChart";
import { ConnectorActivityCard } from "./ConnectorActivityCard";
import { PlatformBanner } from "./PlatformBanner";
import { AGENT_PACKS } from "./packs.data";
import { PLANS } from "./planes.data";

// Mi suscripción = dashboard bento de ancho completo (identidad núcleo, fuente display). Panel informativo
// para decidir con datos: plan + estado + pack + KPIs + interacciones + gráficas reales (serie diaria y por
// agente). Las cuentas 'platform' ven la MISMA vista completa + banner honesto — no se limita nada.
export function PlanActualSection() {
  const { locale } = useI18n();
  const en = locale === "en";
  const { agents, active } = useAgentCenter(supabaseAgentCatalogRepository);
  const { sub } = useMySubscription();
  const mine = agents.filter((a) => active.has(a.code));
  const pack = sub?.packCode ? AGENT_PACKS.find((p) => p.sku === sub.packCode) : null;
  const platform = sub?.status === "platform";
  const planName = PLANS.find((p) => p.sku === sub?.planBase)?.name ?? "—";
  const shownStatus: MembershipStatus = platform ? "active" : (sub?.status ?? "active");
  const agentLabels = Object.fromEntries(agents.map((a) => [a.code, en ? a.nameEn : a.name]));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-neutral-900 md:text-3xl">{en ? "My subscription" : "Mi suscripción"}<span className="text-amber-500">.</span></h2>
        <MembershipBadge status={shownStatus} />
      </div>
      {platform && <PlatformBanner />}
      <KpiGrid agentCount={mine.length} status={shownStatus} planName={planName} />
      <UsageMonthStat />
      <PlanLadder planBase={sub?.planBase ?? null} />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <UsageDailyChart />
        <UsageByAgentChart labels={agentLabels} />
      </div>
      <ConnectorActivityCard />
      {pack && (
        <div className="flex items-center justify-between rounded-2xl bg-neutral-50 px-5 py-3 ring-1 ring-neutral-200">
          <span className="text-sm text-neutral-600">{en ? "Active agent pack" : "Pack de agentes activo"}</span>
          <span className="text-sm font-bold text-neutral-900">{pack.name} · ${pack.price}/mes</span>
        </div>
      )}
      <p className="text-xs text-neutral-400">{en ? "Payment method and billing appear once payment is connected." : "El método de pago y la facturación aparecen cuando se conecte el pago."}</p>
    </div>
  );
}
