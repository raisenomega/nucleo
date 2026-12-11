import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { respondQuote } from "@quotes/infrastructure/supabase-public-quote.repository";
import { provisionPortal } from "@shared/portal/portal-provision.repository";

// Decisión (aceptar/rechazar) de /aprobar. Sin fricción de PDF: la cotización ya se ve inline y al aceptar la
// pantalla cambia a "Pagar con tarjeta" + crear cuenta; descargar/imprimir vive en el portal del cliente.
export function QuoteDecision({ token, onDone }: {
  token: string;
  onDone: (d: "accepted" | "rejected", invoiceToken?: string | null) => void;
}) {
  const { t } = useI18n();
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function respond(decision: "accepted" | "rejected") {
    setBusy(true);
    const r = await respondQuote(token, decision, note);
    if (r.status !== "ok") { setBusy(false); window.alert(t("respondError")); return; }
    // H.1b: al aceptar, provisiona el portal del cliente (fire-and-forget; no bloquea ni rompe la venta).
    if (decision === "accepted") provisionPortal({ token });
    setBusy(false);
    onDone(decision, decision === "accepted" ? r.invoice_token ?? null : null);
  }

  return (
    <div className="space-y-4">
      <p className="text-center text-lg font-semibold">{t("quoteAcceptQuestion")}</p>
      <div className="flex gap-4">
        <button type="button" disabled={busy} onClick={() => void respond("accepted")}
          className="flex-1 rounded-lg bg-green-600 px-4 py-3 font-bold text-white disabled:opacity-50">{t("acceptQuote")}</button>
        <button type="button" disabled={busy} onClick={() => setRejecting(true)}
          className="flex-1 rounded-lg bg-red-600 px-4 py-3 font-bold text-white disabled:opacity-50">{t("rejectQuote")}</button>
      </div>
      {rejecting && <div className="space-y-2">
        <textarea maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("rejectReason")} rows={2}
          className="w-full rounded-lg border border-border bg-background p-2 text-sm" />
        <button type="button" disabled={busy} onClick={() => void respond("rejected")}
          className="rounded-lg bg-red-600 px-4 py-2 font-bold text-white disabled:opacity-50">{t("rejectQuote")}</button>
      </div>}
    </div>
  );
}
