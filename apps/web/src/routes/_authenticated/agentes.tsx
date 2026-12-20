import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { planRevelaNav } from "@admin/domain/plan-modules";
import { AgentCenterPage } from "@cognition/presentation/AgentCenterPage";

export const Route = createFileRoute("/_authenticated/agentes")({ component: Agentes });

// Centro de agentes (módulo interno Pro). TECHO DURO: oculto por URL a planes sin "agentes" (ej. Starter).
function Agentes() {
  const { plan } = useModuleAccess();
  if (!planRevelaNav("agentes", plan)) return <Navigate to="/dashboard" />;
  return <AgentCenterPage />;
}
