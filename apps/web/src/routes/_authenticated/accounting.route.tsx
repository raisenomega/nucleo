import { createFileRoute, Outlet, Navigate, useNavigate, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { AccountingLockGate } from "@accounting/presentation/AccountingLockGate";
import { acctUnlocked, acctTouch } from "@shared/lib/accounting-lock";

// Layout de /accounting: gate por módulo + candado PIN con expiración por inactividad (10 min). Sub-rutas en el Outlet.
export const Route = createFileRoute("/_authenticated/accounting")({ component: AccountingLayout });

const ACTS = ["click", "keydown", "scroll"] as const;
const SECTIONS: Record<string, string> = {
  "balance-sheet": "Balance General", "income-statement": "Estado de Resultados",
  "cash-flow": "Flujo de Caja", "chart": "Plan de Cuentas", "journal": "Libro Diario",
  "payables": "Cuentas por Pagar", "period-close": "Cierre de Período",
};
// Etiqueta legible de la sub-página donde se activa el candado → queda como entity en la bitácora.
const sectionLabel = (path: string) =>
  SECTIONS[path.replace(/^\/accounting\/?/, "").split("/")[0] ?? ""] ?? "Panel de Contabilidad";

function AccountingLayout() {
  const { can } = useModuleAccess();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [unlocked, setUnlocked] = useState(acctUnlocked);
  useEffect(() => {
    if (!unlocked) return;
    const bump = () => acctTouch();
    const id = window.setInterval(() => { if (!acctUnlocked()) setUnlocked(false); }, 30000);
    for (const e of ACTS) window.addEventListener(e, bump);
    return () => { window.clearInterval(id); for (const e of ACTS) window.removeEventListener(e, bump); };
  }, [unlocked]);
  if (!can("accounting", "view")) return <Navigate to="/dashboard" />;
  if (!unlocked) return <AccountingLockGate entity={sectionLabel(pathname)} onUnlock={() => { acctTouch(); setUnlocked(true); }} onCancel={() => void navigate({ to: "/dashboard" })} />;
  return <Outlet />;
}
