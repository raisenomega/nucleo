import { useState } from "react";
import { CreditCard } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { payInvoiceSavedPm } from "@shared/portal/payment-methods.repository";

// R-Pay3.3: paga la factura con la tarjeta guardada (off_session). Mensaje honesto por cada resultado.
export function InvoicePayButton({ invoiceId, onPaid }: { invoiceId: string; onPaid: () => void }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const pay = async () => {
    setBusy(true); setMsg("");
    const r = await payInvoiceSavedPm(invoiceId);
    setBusy(false);
    if (r.ok) { setMsg(t("pPaySuccess")); onPaid(); return; }
    if (r.status === "no_pm") setMsg(t("pPayNoCard"));
    else if (r.status === "requires_action") setMsg(t("pPaySca"));
    else setMsg(t("pPayDeclined"));
  };
  return (
    <span className="flex flex-col items-end gap-1">
      <button type="button" disabled={busy} onClick={() => void pay()}
        className="flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground disabled:opacity-50">
        <CreditCard className="h-3.5 w-3.5" />{t("pPayWithCard")}
      </button>
      {msg ? <span className="text-xs text-muted-foreground">{msg}</span> : null}
    </span>
  );
}
