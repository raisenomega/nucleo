import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import type { TranslationKey } from "@shared/i18n/translations.keys";
import type { RecoveryItem } from "@forense/presentation/forense-recovery";

const BADGE: Record<string, string> = {
  confirmed: "bg-amber-50 text-amber-700",
  charged: "bg-emerald-50 text-emerald-700",
  void: "bg-muted text-muted-foreground",
};

// FF-10c.2 · Fila del ledger de recuperaciones: monto recuperado, fee congelado, estado, y accion dura
// (Pagar fee via Stripe de plataforma / Anular) solo si confirmada y el usuario puede accionar.
export function ForenseRecoveryRow({
  it, canAct, busy, onPay, onVoid,
}: {
  it: RecoveryItem; canAct: boolean; busy: boolean;
  onPay: (id: string) => void; onVoid: (id: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-3">
      <span className="text-sm font-bold text-foreground">{formatCurrency(it.recovered_amount)}</span>
      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">{t("forenseRecFee")} {formatCurrency(it.fee_amount)}</span>
      {it.source_code && <span className="text-xs text-muted-foreground">{it.source_code}</span>}
      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${BADGE[it.status] ?? "bg-muted text-muted-foreground"}`}>{t(`forenseRecStatus_${it.status}` as TranslationKey)}</span>
      {canAct && it.status === "confirmed" && (
        <span className="ml-auto flex gap-2">
          <button type="button" disabled={busy} onClick={() => onPay(it.id)} className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground disabled:opacity-40">{t("forenseRecPay")}</button>
          <button type="button" disabled={busy} onClick={() => onVoid(it.id)} className="rounded-full border border-border px-3 py-1 text-xs font-bold text-foreground disabled:opacity-40">{t("forenseRecVoid")}</button>
        </span>
      )}
    </div>
  );
}
