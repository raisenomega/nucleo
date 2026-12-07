import { useNavigate } from "@tanstack/react-router";
import { Bot, Layers, BadgeCheck } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { MembershipStatus } from "@admin/application/useMySubscription.hook";
import { KpiCard } from "./KpiCard";

const STATUS_ES: Record<MembershipStatus, string> = { active: "Activa", paused: "Pausada", disabled: "Desactivada", platform: "Plataforma" };
const STATUS_EN: Record<MembershipStatus, string> = { active: "Active", paused: "Paused", disabled: "Disabled", platform: "Platform" };

// Ventana de KPIs informativos de Mi suscripción. "Agentes activos" es clickeable y lleva al equipo de
// agentes; plan y membresía son solo lectura. Sin cobro aquí — la barra de interacciones vive aparte.
export function KpiGrid({ agentCount, status, planName }: {
  agentCount: number; status: MembershipStatus; planName: string;
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const navigate = useNavigate();
  return (
    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <KpiCard icon={Bot} label={en ? "Active agents" : "Agentes activos"} value={String(agentCount)} onClick={() => void navigate({ to: "/agentes" })} />
      <KpiCard icon={Layers} label={en ? "Current plan" : "Plan actual"} value={planName} />
      <KpiCard icon={BadgeCheck} label={en ? "Membership" : "Membresía"} value={(en ? STATUS_EN : STATUS_ES)[status]} />
    </div>
  );
}
