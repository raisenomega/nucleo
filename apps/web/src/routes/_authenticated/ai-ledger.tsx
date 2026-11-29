import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useSession } from "@shared/providers/SessionProvider";
import { AILedgerPage } from "@admin/presentation/AILedgerPage";

export const Route = createFileRoute("/_authenticated/ai-ledger")({ component: Page });

// Solo superadmin (plataforma): Libro Mayor de tokens/dinero de IA por tenant.
function Page() {
  const { session } = useSession();
  if (session?.role !== "superadmin") return <Navigate to="/dashboard" />;
  return <AILedgerPage />;
}
