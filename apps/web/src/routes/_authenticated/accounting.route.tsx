import { createFileRoute, Outlet, Navigate, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { AccountingLockGate } from "@accounting/presentation/AccountingLockGate";

// Layout de /accounting: gate por módulo + candado PIN (step-up) por sesión. Las sub-rutas rinden en el Outlet.
export const Route = createFileRoute("/_authenticated/accounting")({ component: AccountingLayout });

function AccountingLayout() {
  const { can } = useModuleAccess();
  const navigate = useNavigate();
  const [unlocked, setUnlocked] = useState(() => { try { return sessionStorage.getItem("acct_unlocked") === "1"; } catch { return false; } });
  if (!can("accounting", "view")) return <Navigate to="/dashboard" />;
  if (!unlocked) return <AccountingLockGate onUnlock={() => setUnlocked(true)} onCancel={() => void navigate({ to: "/dashboard" })} />;
  return <Outlet />;
}
