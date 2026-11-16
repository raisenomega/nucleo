import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useSession } from "@shared/providers/SessionProvider";
import { AgentBoardPage } from "@cognition/presentation/AgentBoardPage";

export const Route = createFileRoute("/_authenticated/agent-board")({ component: Page });

// SOLO superadmin (plataforma): Mesa Colectiva / pizarrón A2A. Ningún tenant ni su ceo lo ve.
function Page() {
  const { session } = useSession();
  if (session?.role !== "superadmin") return <Navigate to="/dashboard" />;
  return <AgentBoardPage />;
}
