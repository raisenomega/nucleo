import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SmartSearch } from "@shared/components/SmartSearch";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useSession } from "@shared/providers/SessionProvider";
import { useQuotes } from "@quotes/application/useQuotes.hook";
import { supabaseQuoteRepository } from "@quotes/infrastructure/supabase-quote.repository";
import { supabaseSalesOrderRepository } from "@sales/infrastructure/supabase-sales-order.repository";
import { QuoteForm } from "@quotes/presentation/QuoteForm";
import { QuoteTable } from "@quotes/presentation/QuoteTable";
import { QuoteDetail } from "@quotes/presentation/QuoteDetail";
import { SendQuoteDialog } from "@quotes/presentation/SendQuoteDialog";
import { QuoteKpis } from "@quotes/presentation/QuoteKpis";
import type { Quote, QuoteStatus } from "@quotes/domain/quote.types";

export const Route = createFileRoute("/_authenticated/quotes")({
  component: QuotesPage,
  validateSearch: (s: Record<string, unknown>): { quote?: string; send?: boolean } => ({ quote: typeof s.quote === "string" ? s.quote : undefined, send: s.send === true || s.send === "1" }),
});

function QuotesPage() {
  const { t } = useI18n(); const { can } = useModuleAccess(); const { session } = useSession();
  const navigate = useNavigate();
  const { quote, send } = Route.useSearch();
  const m = useQuotes(supabaseQuoteRepository);
  const [creating, setCreating] = useState(false); const [viewing, setViewing] = useState<Quote | null>(null);
  const [editing, setEditing] = useState<Quote | null>(null); const [sending, setSending] = useState<Quote | null>(null);
  const [openedId, setOpenedId] = useState<string | undefined>();
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? m.list.filter((x) => `${x.clientName} ${x.quoteNumber ?? ""}`.toLowerCase().includes(s)) : m.list;
  }, [m.list, q]);
  // Deep-link desde el detalle del cliente: abre la cotización indicada al cargar la lista.
  useEffect(() => {
    if (!quote || quote === openedId || m.list.length === 0) return;
    const q = m.list.find((x) => x.id === quote);
    if (q) { if (send && can("quotes", "edit")) setSending(q); else setViewing(q); setOpenedId(quote); }
  }, [quote, send, openedId, m.list, can]);
  if (!can("quotes", "view")) return <Navigate to="/dashboard" />;
  const onStatus = (s: QuoteStatus) => { if (viewing) { void m.setStatus(viewing.id, s); setViewing(null); } };
  const onConvert = () => { if (viewing) { void m.convert(viewing.id).then((r) => { if (r.ok) void navigate({ to: "/billing", search: { invoice: r.value } }); else window.alert(r.error); }); setViewing(null); } };
  const onOpenInvoice = (invId: string) => { setViewing(null); void navigate({ to: "/billing", search: { invoice: invId } }); };
  const onCreateOrder = () => { if (viewing) { void supabaseSalesOrderRepository.createFromQuote(viewing.id).then((r) => { if (r.ok) void navigate({ to: "/sales-orders" }); else window.alert(r.error); }); setViewing(null); } };
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("quotes")}</h1>
          <div className="flex flex-1 items-center justify-end gap-2">
            <SmartSearch value={q} onChange={setQ} placeholder={t("searchClient")} className="w-full max-w-xs" />
            {can("quotes", "create") && <button type="button" onClick={() => setCreating((v) => !v)}
              className="flex shrink-0 items-center gap-2 rounded-lg bg-primary text-primary-foreground px-3 py-2 text-sm font-bold"><Plus className="h-4 w-4" /> {t("newQuote")}</button>}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">{t("quotesSubtitle")}</p>
      </div>
      <QuoteKpis s={m.summary} />
      {(creating || editing) && <QuoteForm initial={editing ?? undefined}
        onSubmit={editing ? (d) => m.update(editing.id, d) : m.save}
        onCancel={() => { setCreating(false); setEditing(null); }} />}
      <QuoteTable rows={shown} onView={setViewing} />
      {viewing && <QuoteDetail quote={viewing} canManage={can("quotes", "edit")} onStatus={onStatus} onConvert={onConvert} onOpenInvoice={onOpenInvoice} onCreateOrder={onCreateOrder}
        onEdit={() => { setEditing(viewing); setViewing(null); }} onSend={() => { setSending(viewing); setViewing(null); }} onClose={() => setViewing(null)} />}
      {sending && <SendQuoteDialog quote={sending} tenantId={session?.tenantId ?? ""}
        onClose={() => setSending(null)} onSent={() => { setSending(null); void m.reload(); }} />}
    </div>
  );
}
