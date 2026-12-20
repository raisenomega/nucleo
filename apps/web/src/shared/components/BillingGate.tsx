import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useMySubscription } from "@admin/application/useMySubscription.hook";
import { billingState } from "@admin/domain/billing-state";
import { useTrialInfo } from "@shared/hooks/useTrialInfo.hook";
import { PlanLockModal } from "@shared/components/PlanLockModal";

// Gate de facturación app-wide (A2·2): durante la gracia muestra un banner con cuenta regresiva
// (acceso completo); vencida/cancelada muestra un overlay de bloqueo duro que solo deja pasar a
// /planes para re-pagar. active/platform/sin-fila no muestran nada (super-admin y demo intactos).
export function BillingGate({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { sub } = useMySubscription();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { state, daysLeft } = billingState(sub?.status, sub?.graceUntil ?? null, Date.now());
  const { expired: trialExpired } = useTrialInfo();

  // Trial vencido = bloqueo duro app-wide, reusa PlanLockModal no-cerrable; única salida /planes (F-4).
  if (trialExpired && path !== "/planes") return <PlanLockModal bodyKey="planLockBodyTrial" dismissible={false} />;

  if (state === "blocked" && path !== "/planes") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-4" role="dialog" aria-modal="true">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-xl">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Lock className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-display text-xl font-bold text-foreground">{t("billingBlockedTitle")}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("billingBlockedBody")}</p>
          <p className="mt-3 text-xs text-muted-foreground">{t("billingBlockedContact")}</p>
          <Link to="/planes" className="mt-5 flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90">
            {t("planLockCta")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {state === "grace" && (
        <div className="flex items-center justify-between gap-3 bg-amber-500/15 px-4 py-2 text-sm font-medium text-amber-700 dark:text-amber-300">
          <span>{t("billingGraceMsg", { days: daysLeft ?? 0 })}</span>
          <Link to="/planes" className="shrink-0 rounded-md bg-amber-500 px-3 py-1 text-xs font-bold text-white transition hover:bg-amber-600">
            {t("planLockCta")}
          </Link>
        </div>
      )}
      {children}
    </>
  );
}
