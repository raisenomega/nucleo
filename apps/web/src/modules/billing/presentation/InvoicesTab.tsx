import { useEffect, useMemo, useState } from "react";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useInvoices } from "@billing/application/useInvoices.hook";
import { supabaseInvoiceRepository } from "@billing/infrastructure/supabase-invoice.repository";
import { InvoiceForm } from "@billing/presentation/InvoiceForm";
import { InvoiceTable } from "@billing/presentation/InvoiceTable";
import { InvoiceDetail } from "@billing/presentation/InvoiceDetail";
import { BillingKpis } from "@billing/presentation/BillingKpis";
import type { Invoice } from "@billing/domain/invoice.types";

type Props = { initialInvoiceId?: string; query: string; creating: boolean; onCloseCreate: () => void };

export function InvoicesTab({ initialInvoiceId, query, creating, onCloseCreate }: Props) {
  const { can } = useModuleAccess();
  const m = useInvoices(supabaseInvoiceRepository);
  const [viewing, setViewing] = useState<Invoice | null>(null);
  const [openedId, setOpenedId] = useState<string | undefined>();
  const shown = useMemo(() => {
    const s = query.trim().toLowerCase();
    return s ? m.list.filter((x) => `${x.clientName} ${x.invoiceNumber ?? ""}`.toLowerCase().includes(s)) : m.list;
  }, [m.list, query]);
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
      <BillingKpis s={m.summary} />
      {creating && <InvoiceForm onSubmit={m.save} onCancel={onCloseCreate} />}
      <InvoiceTable rows={shown} onView={setViewing} />
      {viewing && <InvoiceDetail inv={viewing} canManage={can("billing", "edit")} onChanged={() => void m.reload()} onCancel={cancel} onClose={() => setViewing(null)} />}
    </div>
  );
}
