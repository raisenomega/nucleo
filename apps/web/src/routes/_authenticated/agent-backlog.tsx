import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useSession } from "@shared/providers/SessionProvider";
import { AgentBacklogPage } from "@cognition/presentation/AgentBacklogPage";

export const Route = createFileRoute("/_authenticated/agent-backlog")({ component: Page });

// SOLO superadmin (plataforma): is_superadmin en las RPC. Vive debajo de "Agentes" en el sidebar de
// plataforma; ningún tenant ni su ceo lo ve.
function Page() {
  const { session } = useSession();
  if (session?.role !== "superadmin") return <Navigate to="/dashboard" />;
  return <AgentBacklogPage />;
}
