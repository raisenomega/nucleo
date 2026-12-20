import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { planRevelaNav } from "@admin/domain/plan-modules";
import { AgentMarketplacePage } from "@cognition/presentation/AgentMarketplacePage";

export const Route = createFileRoute("/_authenticated/equipo-de-agentes")({ component: EquipoDeAgentes });

// Marketplace de agentes (módulo interno Pro). TECHO DURO: oculto por URL a planes sin "agentes".
function EquipoDeAgentes() {
  const { plan } = useModuleAccess();
  if (!planRevelaNav("agentes", plan)) return <Navigate to="/dashboard" />;
  return <AgentMarketplacePage />;
}
