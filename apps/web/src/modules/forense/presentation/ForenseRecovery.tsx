import { useState } from "react";
import { HandCoins } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { useForenseRecovery } from "@forense/presentation/forense-recovery";
import { ForenseRecoveryRow } from "@forense/presentation/ForenseRecoveryRow";

// FF-10c.2 · Fee de recuperacion (15%): confirmar un reintegro recibido (congela el fee) + ledger con
// totales + cobrar el fee via Checkout de plataforma. Confirmar/cobrar/anular son is_ceo_or_above (gate RPC).
export function ForenseRecovery() {
  const { t } = useI18n();
  const { data, busy, confirm, voidItem, payFee } = useForenseRecovery();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  if (data.state === "none") return null;
  const items = data.items ?? [];
  const canAct = !!data.can_act;
  const submit = () => {
    const n = Number(amount);
    if (n > 0) { void confirm(n, note); setAmount(""); setNote(""); }
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-bold text-foreground"><HandCoins className="h-4 w-4" /> {t("forenseRecTitle")}</span>
        <span className="flex gap-3 text-xs text-muted-foreground">
          <span>{t("forenseRecPending")}: <b className="text-foreground">{formatCurrency(data.fees_pending ?? 0)}</b></span>
          <span>{t("forenseRecCharged")}: <b className="text-foreground">{formatCurrency(data.fees_charged ?? 0)}</b></span>
        </span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{t("forenseRecIntro")}</p>
      {canAct && (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="flex flex-col text-xs text-muted-foreground">{t("forenseRecAmount")}
            <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 w-40 rounded-lg border border-border bg-background px-2 py-1 text-sm text-foreground" />
          </label>
          <label className="flex flex-1 flex-col text-xs text-muted-foreground">{t("forenseRecNote")}
            <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1 text-sm text-foreground" />
          </label>
          <button type="button" disabled={busy || !(Number(amount) > 0)} onClick={submit} className="rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-40">{t("forenseRecConfirm")}</button>
        </div>
      )}
      {canAct && <p className="mt-1 text-xs text-muted-foreground">{t("forenseRecConfirmHint")}</p>}
      {items.length === 0
        ? <p className="mt-3 text-sm text-muted-foreground">{t("forenseRecEmpty")}</p>
        : <div className="mt-3 space-y-2">{items.map((it) => (
            <ForenseRecoveryRow key={it.id} it={it} canAct={canAct} busy={busy} onPay={payFee} onVoid={voidItem} />
          ))}</div>}
    </div>
  );
}
