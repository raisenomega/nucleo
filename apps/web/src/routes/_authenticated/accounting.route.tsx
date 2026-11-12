import { createFileRoute, Outlet, Navigate, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { AccountingLockGate } from "@accounting/presentation/AccountingLockGate";
import { acctUnlocked, acctTouch } from "@shared/lib/accounting-lock";

// Layout de /accounting: gate por módulo + candado PIN con expiración por inactividad (10 min). Sub-rutas en el Outlet.
export const Route = createFileRoute("/_authenticated/accounting")({ component: AccountingLayout });

const ACTS = ["click", "keydown", "scroll"] as const;
function AccountingLayout() {
  const { can } = useModuleAccess();
  const navigate = useNavigate();
  const [unlocked, setUnlocked] = useState(acctUnlocked);
  useEffect(() => {
    if (!unlocked) return;
    const bump = () => acctTouch();
    const id = window.setInterval(() => { if (!acctUnlocked()) setUnlocked(false); }, 30000);
    for (const e of ACTS) window.addEventListener(e, bump);
    return () => { window.clearInterval(id); for (const e of ACTS) window.removeEventListener(e, bump); };
  }, [unlocked]);
  if (!can("accounting", "view")) return <Navigate to="/dashboard" />;
  if (!unlocked) return <AccountingLockGate onUnlock={() => { acctTouch(); setUnlocked(true); }} onCancel={() => void navigate({ to: "/dashboard" })} />;
  return <Outlet />;
}
