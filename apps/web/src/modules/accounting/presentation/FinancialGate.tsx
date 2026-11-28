import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@shared/lib/supabase";
import { AccountingLockGate } from "@accounting/presentation/AccountingLockGate";
import { acctUnlocked, acctTouch, acctSession, acctAlreadyLogged, acctMarkLogged } from "@shared/lib/accounting-lock";

// Registra la sección en la bitácora una sola vez por desbloqueo (reusa razón/propósito del PIN). Best-effort:
// si el registro falla no bloquea el acceso.
async function logSection(section: string) {
  const s = acctSession(); if (!s || acctAlreadyLogged(section)) return;
  acctMarkLogged(section);
  try { await supabase.rpc("log_accounting_access", { p_entity: section, p_reason: s.reason, p_purpose: s.purpose }); } catch { /* no bloquear */ }
}

// Candado PIN compartido de áreas financieras sensibles. Un desbloqueo (10 min, expira por inactividad) cubre
// todas; cada sección abierta queda en bitácora (dedup). Se envuelve el contenido TRAS el check de acceso al módulo.
export function FinancialGate({ section, children }: { section: string; children: ReactNode }) {
  const navigate = useNavigate();
  const [unlocked, setUnlocked] = useState(acctUnlocked);
  useEffect(() => {
    if (!unlocked) return;
    void logSection(section);
    // Tope ABSOLUTO de 10 min: el desbloqueo NO se renueva por actividad. Al vencer, vuelve a pedir PIN
    // (y esa nueva entrada queda en bitácora) — mide el comportamiento, no "desbloquea y listo".
    const id = window.setInterval(() => { if (!acctUnlocked()) setUnlocked(false); }, 15000);
    return () => window.clearInterval(id);
  }, [unlocked, section]);
  if (!unlocked) return <AccountingLockGate entity={section} onUnlock={() => { acctTouch(); setUnlocked(true); }} onCancel={() => void navigate({ to: "/dashboard" })} />;
  return <>{children}</>;
}
