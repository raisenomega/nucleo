import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useSession } from "@shared/providers/SessionProvider";
import { AgentBacklogPage } from "@cognition/presentation/AgentBacklogPage";

export const Route = createFileRoute("/_authenticated/agent-backlog")({ component: Page });

// Solo dueño/superadmin (is_ceo_or_above en las RPC). Justo debajo de "Agentes" en el sidebar.
function Page() {
  const { session } = useSession();
  const allowed = session?.role === "ceo" || session?.role === "superadmin";
  if (!allowed) return <Navigate to="/dashboard" />;
  return <AgentBacklogPage />;
}
