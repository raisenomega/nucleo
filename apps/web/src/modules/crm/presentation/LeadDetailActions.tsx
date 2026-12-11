import { useState } from "react";
import { Archive, Copy, Pencil, Receipt, FileText, FileDown, Send } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { leadDoc } from "@crm/presentation/pdf/lead-pdf";
import { leadExistingQuote, leadExistingInvoice } from "@crm/presentation/lead-docs";
import { LeadDocExistsDialog } from "@crm/presentation/LeadDocExistsDialog";
import { supabaseInvoiceRepository } from "@billing/infrastructure/supabase-invoice.repository";
import { supabaseQuoteRepository } from "@quotes/infrastructure/supabase-quote.repository";
import type { Lead } from "@crm/domain/lead.types";

type Dlg = { kind: "quote" | "invoice"; id: string; number: string | null };

// Acciones del detalle (gateadas por module_access). Cotizar/Factura: si el lead YA tiene uno, abre un
// diálogo honesto (abrir el existente vs crear nuevo) en vez de duplicar en silencio (bug #228→#238).
export function LeadDetailActions({ lead, onEdit, onDuplicate, onArchive }: {
  lead: Lead; onEdit: () => void; onDuplicate: () => void; onArchive: () => void;
}) {
  const { t } = useI18n();
  const { can } = useModuleAccess();
  const nav = useNavigate();
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const [dlg, setDlg] = useState<Dlg | null>(null);
  const edit = can("leads", "edit"), create = can("leads", "create"), docs = can("leads", "documents");
  async function newQuote() {
    const r = await supabaseQuoteRepository.fromLead(lead.id);
    if (r.ok) void nav({ to: "/quotes", search: { quote: r.value } }); else window.alert(r.error);
  }
  async function newInvoice() {
    const r = await supabaseInvoiceRepository.fromLead(lead.id);
    if (r.ok) void nav({ to: "/billing", search: { invoice: r.value } }); else window.alert(r.error);
  }
  // COT-DUP-1: borrador → actualizar+abrir directo (fromLead re-sincroniza, no duplica);
  // enviada/aceptada → diálogo honesto (abrir la enviada vs crear revisión nueva).
  async function quote() {
    const ex = await leadExistingQuote(lead.id);
    if (ex && ex.status !== "draft") setDlg({ kind: "quote", id: ex.id, number: ex.number }); else void newQuote();
  }
  // Enviar cotización: reusa la enviada, o crea/re-sincroniza el borrador, y abre el diálogo WA+Email.
  async function sendQuote() {
    const ex = await leadExistingQuote(lead.id);
    if (ex && ex.status !== "draft") { void nav({ to: "/quotes", search: { quote: ex.id, send: true } }); return; }
    const r = await supabaseQuoteRepository.fromLead(lead.id);
    if (r.ok) void nav({ to: "/quotes", search: { quote: r.value, send: true } }); else window.alert(r.error);
  }
  async function invoice() {
    const ex = await leadExistingInvoice(lead.id);
    if (ex) setDlg({ kind: "invoice", id: ex.id, number: ex.number }); else void newInvoice();
  }
  function openExisting() {
    if (dlg?.kind === "quote") void nav({ to: "/quotes", search: { quote: dlg.id } });
    else if (dlg) void nav({ to: "/billing", search: { invoice: dlg.id } });
    setDlg(null);
  }
  function createNew() { const k = dlg?.kind; setDlg(null); void (k === "invoice" ? newInvoice() : newQuote()); }
  const b = "flex items-center gap-1 rounded-lg bg-secondary px-2 py-1 text-xs font-body hover:bg-primary hover:text-primary-foreground";
  return (
    <div className="flex flex-wrap gap-2">
      {edit && <button type="button" onClick={onEdit} className={b}><Pencil className="h-3 w-3" /> {t("edit")}</button>}
      {create && <button type="button" onClick={onDuplicate} className={b}><Copy className="h-3 w-3" /> {t("duplicate")}</button>}
      {edit && <button type="button" onClick={onArchive} className={b}><Archive className="h-3 w-3" /> {t("archive")}</button>}
      {docs && <button type="button" onClick={() => void quote()} className={b}><FileText className="h-3 w-3" /> {t("quote")}</button>}
      {docs && <button type="button" onClick={() => void sendQuote()} className={b}><Send className="h-3 w-3" /> {t("sendQuote")}</button>}
      {docs && <button type="button" onClick={() => void invoice()} className={b}><Receipt className="h-3 w-3" /> {t("invoice")}</button>}
      {docs && <button type="button" disabled={generating} onClick={() => void exportPdf(() => leadDoc(lead, brand, t))} className={`${b} disabled:opacity-50`}><FileDown className="h-3 w-3" /> {generating ? t("generatingPdf") : "PDF"}</button>}
      {dlg && <LeadDocExistsDialog docLabel={dlg.kind === "quote" ? t("quote") : t("invoice")} number={dlg.number}
        onOpen={openExisting} onCreateNew={createNew} onClose={() => setDlg(null)} />}
    </div>
  );
}
