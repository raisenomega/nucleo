import { useCallback, useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { PlatformInvoiceRow } from "./PlatformInvoiceRow";
import { PLANES_MENU } from "./planes-menu.data";
import { platformListInvoices, platformListPaymentMethods, type PlatformInvoice } from "@admin/infrastructure/supabase-platform-pay.repository";
import type { SavedCard } from "@shared/portal/payment-methods.repository";

// Sección "Facturación y recibos" de /planes (A1.4 + R5.4b): facturas del plan (Stripe Invoices de la
// suscripción) + pagar con la tarjeta guardada. Espejo de InvoicesPanel/InvoiceCard del portal del cliente.
export function PlanesFacturacion() {
  const { locale, t } = useI18n();
  const en = locale === "en";
  const item = PLANES_MENU.find((m) => m.key === "facturacion");
  const title = item ? (en ? item.en : item.es) : "Facturación";
  const [invoices, setInvoices] = useState<PlatformInvoice[]>([]);
  const [card, setCard] = useState<SavedCard | null>(null);
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((n) => n + 1), []);
  useEffect(() => { void platformListInvoices().then(setInvoices); }, [tick]);
  useEffect(() => { void platformListPaymentMethods().then((cs) => setCard(cs.find((x) => x.isDefault) ?? cs[0] ?? null)); }, [tick]);
  const owed = invoices.filter((i) => i.status === "open").reduce((s, i) => s + i.amountDue, 0);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h2 className="font-display text-2xl font-bold text-neutral-900 md:text-3xl">{title}<span className="text-amber-500">.</span></h2>
      {owed > 0 ? <p className="text-sm font-bold text-destructive">{t("pTotalOwed")}: {formatCurrency(owed)}</p> : null}
      {invoices.length === 0 ? <p className="text-sm text-muted-foreground">{t("pNoInvoices")}</p> : null}
      {invoices.map((inv) => <PlatformInvoiceRow key={inv.id} invoice={inv} card={card} onPaid={refresh} />)}
    </div>
  );
}
