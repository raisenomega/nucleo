import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SmartSearch } from "@shared/components/SmartSearch";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useInvoices } from "@billing/application/useInvoices.hook";
import { supabaseInvoiceRepository } from "@billing/infrastructure/supabase-invoice.repository";
import { InvoiceForm } from "@billing/presentation/InvoiceForm";
import { InvoiceTable } from "@billing/presentation/InvoiceTable";
import { InvoiceDetail } from "@billing/presentation/InvoiceDetail";
import { BillingKpis } from "@billing/presentation/BillingKpis";
import type { Invoice } from "@billing/domain/invoice.types";

export function InvoicesTab({ initialInvoiceId }: { initialInvoiceId?: string }) {
  const { t } = useI18n(); const { can } = useModuleAccess();
  const m = useInvoices(supabaseInvoiceRepository);
  const [creating, setCreating] = useState(false); const [viewing, setViewing] = useState<Invoice | null>(null);
  const [openedId, setOpenedId] = useState<string | undefined>();
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? m.list.filter((x) => `${x.clientName} ${x.invoiceNumber ?? ""}`.toLowerCase().includes(s)) : m.list;
  }, [m.list, q]);
  // Deep-link desde el detalle del cliente: abre la factura indicada una vez que la lista carga.
  useEffect(() => {
    if (!initialInvoiceId || initialInvoiceId === openedId || m.list.length === 0) return;
    const inv = m.list.find((x) => x.id === initialInvoiceId);
    if (inv) { setViewing(inv); setOpenedId(initialInvoiceId); }
  }, [initialInvoiceId, openedId, m.list]);
  const cancel = () => { if (viewing) { void m.setStatus(viewing.id, "cancelled"); setViewing(null); } };
  return (
    <div className="space-y-4">
      {m.error && <p className="text-sm text-destructive">{m.error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SmartSearch value={q} onChange={setQ} placeholder={t("searchClient")} className="w-full sm:max-w-xs" />
        {can("billing", "create") && <button type="button" onClick={() => setCreating((v) => !v)}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-primary text-primary-foreground px-3 py-2 text-sm font-bold"><Plus className="h-4 w-4" /> {t("newInvoice")}</button>}
      </div>
      <BillingKpis s={m.summary} />
      {creating && <InvoiceForm onSubmit={m.save} onCancel={() => setCreating(false)} />}
      <InvoiceTable rows={shown} onView={setViewing} />
      {viewing && <InvoiceDetail inv={viewing} canManage={can("billing", "edit")} onChanged={() => void m.reload()} onCancel={cancel} onClose={() => setViewing(null)} />}
    </div>
  );
}
