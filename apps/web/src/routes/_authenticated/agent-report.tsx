import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useSession } from "@shared/providers/SessionProvider";
import { AgentReportPage } from "@cognition/presentation/AgentReportPage";

export const Route = createFileRoute("/_authenticated/agent-report")({ component: Page });

// Solo superadmin (plataforma), junto a Agentes/Backlog en el sidebar de plataforma.
function Page() {
  const { session } = useSession();
  if (session?.role !== "superadmin") return <Navigate to="/dashboard" />;
  return <AgentReportPage />;
}
