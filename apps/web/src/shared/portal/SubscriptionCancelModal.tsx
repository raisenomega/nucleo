import { useState } from "react";
import { XCircle } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";
import { cancelSubscription } from "@shared/portal/subscription.repository";
import type { CustomerSubscription } from "@shared/portal/subscription.types";

// Confirmación honesta de cancelación: deja de renovar al final del período + aviso de reversión si el
// compromiso está incompleto. No fabrica el monto de reversión (lo calcula el backend por los términos).
export function SubscriptionCancelModal({ sub, onClose, onDone }: { sub: CustomerSubscription; onClose: () => void; onDone: () => void }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const date = (sub.currentPeriodEnd ?? "").slice(0, 10);
  const underCommit = sub.commitmentCycles != null && sub.cyclesPaid < sub.commitmentCycles;
  async function confirm() {
    setBusy(true); setErr(false);
    const ok = await cancelSubscription(sub.id);
    setBusy(false);
    if (ok) onDone(); else setErr(true);
  }
  return (
    <CenteredModal title={t("subCancelTitle")} icon={<XCircle className="h-4 w-4" />} onClose={onClose} closeLabel={t("svcClose")}>
      <p className="text-sm text-foreground">{t("subCancelStops")}{date && ` (${date})`}.</p>
      {underCommit && <p className="mt-2 rounded-lg bg-amber-500/10 p-2 text-xs font-semibold text-amber-600">{t("subCancelCommit")}</p>}
      {err && <p className="mt-2 text-xs font-semibold text-red-600">{t("subCancelError")}</p>}
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-border bg-transparent px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary">{t("subKeep")}</button>
        <button type="button" disabled={busy} onClick={() => void confirm()} className="flex-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">{t("subCancelConfirm")}</button>
      </div>
    </CenteredModal>
  );
}
