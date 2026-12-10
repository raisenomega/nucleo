import { useState } from "react";
import { ArrowLeft, FileText } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { publicLandingHref } from "@shared/lib/public-landing-href";
import type { PublicQuoteResp } from "@quotes/infrastructure/supabase-public-quote.repository";
import { QuoteDecision } from "@quotes/presentation/QuoteDecision";
import { PortalAccountPanel } from "@shared/portal/PortalAccountPanel";

// Estado 'valid': branding del tenant + detalle + sección decisión + confirmación post-respuesta.
export function QuoteApprovalView({ token, data }: { token: string; data: PublicQuoteResp }) {
  const { t } = useI18n();
  const q = data.quote!; const tn = data.tenant!;
  const [done, setDone] = useState<{ d: "accepted" | "rejected"; invoice: string | null } | null>(null);
  const pdfOk = !!data.pdf_url && !!data.pdf_url_expires_at && data.pdf_url_expires_at > new Date().toISOString();

  if (done) return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4 text-center">
      <div className="space-y-3">
        <p className="text-2xl font-bold text-foreground">{done.d === "accepted" ? t("quoteAcceptedThanks") : t("quoteRejectedThanks")}</p>
        <p className="font-bold">{tn.display_name}</p>
        {tn.contact_phone && <p className="text-muted-foreground">{tn.contact_phone}</p>}
        {done.d === "accepted" && q.client_email && <PortalAccountPanel provision={{ token }} email={q.client_email} />}
        {done.d === "accepted" && done.invoice && <a href={`/factura/${done.invoice}`}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground"><FileText className="h-4 w-4" /> {t("viewPayInvoice")}</a>}
        <div><a href={publicLandingHref()} className="mt-2 inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 font-bold text-foreground"><ArrowLeft className="h-4 w-4" /> {t("backToHome")}</a></div>
      </div>
    </main>
  );

  return (
    <main className="min-h-screen bg-background text-foreground p-4">
      <div className="mx-auto max-w-2xl space-y-4">
        <header className="flex items-center gap-3 border-b pb-3" style={{ borderColor: tn.primary_color }}>
          {tn.logo_url && <img src={tn.logo_url} alt="" className="h-11" />}
          <h1 className="text-xl font-bold" style={{ color: tn.primary_color }}>{tn.display_name ?? tn.legal_name}</h1>
        </header>
        <p className="text-sm"><span className="font-bold">{q.client_name}</span> · {q.quote_number}</p>
        <div className="rounded-lg border border-border">
          {q.items.map((it, i) => (
            <div key={i} className="flex justify-between border-b border-border px-3 py-1 text-sm last:border-0">
              <span>{it.description} ×{it.quantity}</span><span className="font-semibold">{formatCurrency(it.line_total)}</span></div>))}
          <div className="flex justify-between px-3 py-1 text-sm font-bold" style={{ color: tn.primary_color }}>
            <span>{t("grandTotal")}</span><span>{formatCurrency(q.total)}</span></div>
        </div>
        {q.valid_until && <p className="text-sm"><b>{t("validUntil")}:</b> {q.valid_until}</p>}
        {q.terms && <p className="text-xs text-muted-foreground"><b>{t("terms")}:</b> {q.terms}</p>}
        <QuoteDecision token={token} tenantName={tn.display_name ?? ""} contactPhone={tn.contact_phone}
          pdfUrl={data.pdf_url ?? null} pdfOk={pdfOk} onDone={(d, invoice) => setDone({ d, invoice: invoice ?? null })} />
      </div>
    </main>
  );
}
