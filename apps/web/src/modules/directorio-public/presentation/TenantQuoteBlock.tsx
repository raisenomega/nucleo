import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { formatCurrency } from "@shared/lib/format";
import { getProposalQuote, respondQuote } from "@shared/directorio/directorio.pro-billing.repository";
import { openProQuotePdf } from "@shared/directorio/pro-quote-pdf";
import type { ProQuote } from "@shared/directorio/pro-billing.types";
import type { DirTenantCopy, DirTenantLang } from "@directorio-public/data/directorio-tenant.copy";

// DIR-4f·R2 · Lado tenant: la cotización del pro en la fila de la propuesta. Ver PDF + Aceptar (crea el deal) / Rechazar.
const PDF = "inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-foreground hover:bg-secondary";
const ACC = "rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50";
const REJ = "rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-bold text-destructive hover:bg-destructive/10 disabled:opacity-50";
export function TenantQuoteBlock({ proposalId, proName, proLogo, lang, c, onChanged }: { proposalId: string; proName: string; proLogo: string | null; lang: DirTenantLang; c: DirTenantCopy; onChanged: () => void }) {
  const [q, setQ] = useState<ProQuote | null>(null);
  const [busy, setBusy] = useState(false);
  const load = () => { void getProposalQuote(proposalId).then(setQ).catch(() => setQ(null)); };
  useEffect(load, [proposalId]);
  if (!q) return null;
  const respond = async (accept: boolean) => {
    setBusy(true); const e = await respondQuote(q.id, accept); setBusy(false);
    if (!e) { if (accept) onChanged(); else load(); }
  };
  return (
    <div className="mt-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-foreground">{c.quoteTitle} · {q.quoteNumber} · {formatCurrency(q.total ?? 0)}</span>
        <button type="button" onClick={() => void openProQuotePdf(q, proName, proLogo, lang)} className={PDF}><FileText className="h-3.5 w-3.5" />{c.quoteView}</button>
      </div>
      {q.status === "accepted" ? <p className="mt-2 text-xs font-bold text-primary">{c.quoteAccepted}</p>
        : q.status === "rejected" ? <p className="mt-2 text-xs font-bold text-muted-foreground">{c.quoteRejected}</p>
        : <div className="mt-2 flex items-center gap-2">
            <button type="button" disabled={busy} onClick={() => void respond(true)} className={ACC}>{c.quoteAccept}</button>
            <button type="button" disabled={busy} onClick={() => void respond(false)} className={REJ}>{c.quoteReject}</button>
          </div>}
    </div>
  );
}
