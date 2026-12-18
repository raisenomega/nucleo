import { useState } from "react";
import { RotateCcw, Clock, Ban } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { billingState } from "@admin/domain/billing-state";

type Action = "reactivate" | "extend_grace" | "suspend";

// A2·4 · Acciones super-admin de ciclo de vida de ACCESO (modal Mis Ingresos).
// Solo toca status/grace via RPC; no cancela Stripe. Suspender confirma.
export function TenantBillingActions({ status, graceUntil, onAct }: {
  status: string | null; graceUntil: string | null; onAct: (a: Action) => Promise<void>;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const st = billingState(status, graceUntil, Date.now());
  const label = st.state === "grace" ? t("saBillingGraceLeft", { days: st.daysLeft ?? 0 })
    : st.state === "blocked" ? t("billingBlockedTitle") : t("saBillingActive");
  const run = async (a: Action) => {
    if (a === "suspend" && !window.confirm(t("saBillingSuspendConfirm"))) return;
    setBusy(true);
    try { await onAct(a); } finally { setBusy(false); }
  };
  const btn = "flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold hover:bg-secondary disabled:opacity-50";
  return (
    <section>
      <h4 className="mb-1 text-sm font-bold text-foreground">{t("saBillingAccess")}</h4>
      <p className="mb-2 text-xs text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => run("reactivate")} className={btn}><RotateCcw className="h-3.5 w-3.5" />{t("saBillingReactivate")}</button>
        <button type="button" disabled={busy} onClick={() => run("extend_grace")} className={btn}><Clock className="h-3.5 w-3.5" />{t("saBillingExtendGrace")}</button>
        <button type="button" disabled={busy} onClick={() => run("suspend")} className={`${btn} text-destructive`}><Ban className="h-3.5 w-3.5" />{t("saBillingSuspend")}</button>
      </div>
    </section>
  );
}
