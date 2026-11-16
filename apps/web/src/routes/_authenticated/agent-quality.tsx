import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useSession } from "@shared/providers/SessionProvider";
import { AgentQualityPage } from "@cognition/presentation/AgentQualityPage";

export const Route = createFileRoute("/_authenticated/agent-quality")({ component: Page });

// SOLO superadmin (plataforma): debajo de "Backlog de Agentes". Ningún tenant ni su ceo lo ve.
function Page() {
  const { session } = useSession();
  if (session?.role !== "superadmin") return <Navigate to="/dashboard" />;
  return <AgentQualityPage />;
}
