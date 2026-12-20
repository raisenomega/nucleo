import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { planRevelaNav } from "@admin/domain/plan-modules";
import { AgendaPage } from "@agenda/presentation/AgendaPage";

export const Route = createFileRoute("/_authenticated/agenda")({
  validateSearch: (s: Record<string, unknown>): { view?: string; week?: string; month?: string } => ({
    view: typeof s.view === "string" ? s.view : undefined,
    week: typeof s.week === "string" ? s.week : undefined,
    month: typeof s.month === "string" ? s.month : undefined,
  }),
  component: Page,
});

// Agenda (operaciones, Pro). TECHO DURO: oculto por URL a planes sin operaciones (ej. Starter).
function Page() {
  const { plan } = useModuleAccess();
  const search = Route.useSearch();
  const nav = useNavigate();
  const onSearch = (patch: { view?: string; week?: string; month?: string }) => void nav({ to: "/agenda", search: (prev) => ({ ...prev, ...patch }) });
  if (!planRevelaNav("operations", plan)) return <Navigate to="/dashboard" />;
  return <AgendaPage search={search} onSearch={onSearch} />;
}
