import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { InvoiceCard } from "@shared/portal/InvoiceCard";
import { formatCurrency } from "@shared/lib/format";
import { listPaymentMethods, type SavedCard } from "@shared/portal/payment-methods.repository";
import type { useCustomerCommerce } from "@shared/portal/useCustomerCommerce.hook";

// Panel de facturas: total adeudado + tarjetas; carga la tarjeta predeterminada para el botón "Pagar con ...".
export function InvoicesPanel({ c }: { c: ReturnType<typeof useCustomerCommerce> }) {
  const { t } = useI18n();
  const [card, setCard] = useState<SavedCard | null>(null);
  useEffect(() => { void listPaymentMethods().then((cs) => setCard(cs.find((x) => x.isDefault) ?? cs[0] ?? null)); }, []);
  const owed = c.invoices.filter((i) => i.status !== "paid").reduce((s, i) => s + i.total, 0);
  return (
    <div className="space-y-3">
      {owed > 0 && <p className="text-sm font-bold text-destructive">{t("pTotalOwed")}: {formatCurrency(owed)}</p>}
      {c.invoices.length === 0 && <p className="text-sm text-muted-foreground">{t("pNoInvoices")}</p>}
      {c.invoices.map((inv) => <InvoiceCard key={inv.id} invoice={inv} card={card} onPaid={() => void c.refresh()} />)}
    </div>
  );
}
