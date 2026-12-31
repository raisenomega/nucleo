// DIR-4f·R2 · Render client-side del PDF de la cotización del pro (reusa SalesDocPdf). Abre en pestaña.
// brand = identidad del PRO (lo provee cada lado: el pro de su ficha, el tenant de la propuesta). SIN tenant.
import { renderPdfBlob } from "@shared/pdf/render-blob";
import { DEFAULT_PDF_COLORS } from "@shared/pdf/pdf-brand";
import type { ProQuote } from "./pro-billing.types";

const money = (n: number) => `$${n.toFixed(2)}`;
const L = {
  es: { quote: "COTIZACIÓN", date: "Fecha", valid: "Válida hasta", client: "Cliente", desc: "Descripción", qty: "Cant.", price: "Precio", disc: "Desc.", tax: "Imp.", total: "Total", sub: "Subtotal", notes: "Notas y términos" },
  en: { quote: "QUOTE", date: "Date", valid: "Valid until", client: "Client", desc: "Description", qty: "Qty", price: "Price", disc: "Disc.", tax: "Tax", total: "Total", sub: "Subtotal", notes: "Notes & terms" },
} as const;

export async function openProQuotePdf(q: ProQuote, proName: string, proLogo: string | null, lang: "es" | "en"): Promise<boolean> {
  const t = L[lang];
  const amount = q.total ?? 0;
  const sub = q.subtotal ?? amount;
  const rows = q.items.length > 0
    ? q.items.map((i) => [i.description, i.quantity, money(i.unitPrice), `${i.discountPct}%`, `${i.taxPct}%`, money(i.lineTotal)])
    : [[q.scope || q.serviceType, 1, money(amount), "0%", "0%", money(amount)]];
  const clientLines = [q.clientPhone, q.clientEmail, q.clientAddress].filter((v) => v.trim());
  const { SalesDocPdf } = await import("@shared/pdf/SalesDocPdf");
  const num = `${t.quote} ${q.quoteNumber}`;
  const meta = [`${t.date}: ${q.createdAt.slice(0, 10)}`, ...(q.validUntil ? [`${t.valid}: ${q.validUntil}`] : [])];
  const blob = await renderPdfBlob(
    <SalesDocPdf brand={{ name: proName, logo: proLogo, primaryColor: DEFAULT_PDF_COLORS.primary, accentColor: DEFAULT_PDF_COLORS.accent }}
      docTitle={num} docNumber={num} metaLines={meta}
      clientTitle={t.client} clientName={q.clientName} clientLines={clientLines}
      itemHeaders={[t.desc, t.qty, t.price, t.disc, t.tax, t.total]} itemWidths={[40, 10, 15, 12, 11, 12]}
      itemRows={rows}
      totals={[{ label: t.sub, value: money(sub) }, { label: t.total.toUpperCase(), value: money(amount), grand: true }]}
      sections={q.notes || q.terms ? [{ title: t.notes, body: [q.notes, q.terms].filter(Boolean).join("\n\n") }] : []} />,
  );
  if (!blob) return false;
  window.open(URL.createObjectURL(blob), "_blank", "noopener");
  return true;
}
