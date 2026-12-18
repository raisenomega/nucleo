import { useState } from "react";
import { CreditCard } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { SavedCard } from "@shared/portal/payment-methods.repository";
import { platformPayInvoice } from "@admin/infrastructure/supabase-platform-pay.repository";

// A1.4: paga la factura del plan con la tarjeta predeterminada (off_session). Espejo de InvoicePayButton.
export function PlatformInvoicePayButton({ invoiceId, card, onPaid }: { invoiceId: string; card: SavedCard | null; onPaid: () => void }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  if (!card) return <span className="text-xs text-muted-foreground">{t("pPayNoCard")}</span>;
  const pay = async () => {
    setBusy(true); setMsg("");
    const r = await platformPayInvoice(invoiceId);
    setBusy(false);
    if (r.ok) { setMsg(t("pPaySuccess")); onPaid(); return; }
    if (r.status === "no_pm") setMsg(t("pPayNoCard"));
    else if (r.status === "requires_action") setMsg(t("pPaySca"));
    else setMsg(t("pPayDeclined"));
  };
  return (
    <span className="flex flex-col items-end gap-1">
      <button type="button" disabled={busy} onClick={() => void pay()}
        className="flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-bold capitalize text-primary-foreground disabled:opacity-50">
        <CreditCard className="h-3.5 w-3.5" />{t("pPayWith")} {card.brand} ····{card.last4}
      </button>
      {msg ? <span className="text-xs text-muted-foreground">{msg}</span> : null}
    </span>
  );
}
