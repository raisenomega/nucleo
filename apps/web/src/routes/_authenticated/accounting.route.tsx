import { createFileRoute, Outlet, Navigate, useLocation } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { FinancialGate } from "@accounting/presentation/FinancialGate";

// Layout de /accounting: gate por módulo + candado PIN compartido (FinancialGate). La sub-página donde se
// activa el candado se registra en bitácora (dedup por desbloqueo). Sub-rutas en el Outlet.
export const Route = createFileRoute("/_authenticated/accounting")({ component: AccountingLayout });

const SECTIONS: Record<string, string> = {
  "balance-sheet": "Balance General", "income-statement": "Estado de Resultados",
  "cash-flow": "Flujo de Caja", "chart": "Plan de Cuentas", "journal": "Libro Diario",
  "payables": "Cuentas por Pagar", "period-close": "Cierre de Período",
};
const sectionLabel = (path: string) =>
  SECTIONS[path.replace(/^\/accounting\/?/, "").split("/")[0] ?? ""] ?? "Panel de Contabilidad";

function AccountingLayout() {
  const { can } = useModuleAccess();
  const { pathname } = useLocation();
  if (!can("accounting", "view")) return <Navigate to="/dashboard" />;
  return <FinancialGate section={sectionLabel(pathname)}><Outlet /></FinancialGate>;
}
