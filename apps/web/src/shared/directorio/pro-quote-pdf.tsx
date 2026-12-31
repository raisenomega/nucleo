// DIR-4f·R2 · Render client-side del PDF de la cotización del pro (reusa SalesDocPdf). Abre en pestaña.
// brand = identidad del PRO (lo provee cada lado: el pro de su ficha, el tenant de la propuesta). SIN tenant.
import { renderPdfBlob } from "@shared/pdf/render-blob";
import { DEFAULT_PDF_COLORS } from "@shared/pdf/pdf-brand";
import type { ProQuote } from "./pro-billing.types";

const money = (n: number) => `$${n.toFixed(2)}`;
const L = {
  es: { quote: "COTIZACIÓN", date: "Fecha", client: "Cliente", desc: "Descripción", qty: "Cant.", price: "Precio", disc: "Desc.", tax: "Imp.", total: "Total", sub: "Subtotal" },
  en: { quote: "QUOTE", date: "Date", client: "Client", desc: "Description", qty: "Qty", price: "Price", disc: "Disc.", tax: "Tax", total: "Total", sub: "Subtotal" },
} as const;

export async function openProQuotePdf(q: ProQuote, proName: string, proLogo: string | null, lang: "es" | "en"): Promise<boolean> {
  const t = L[lang];
  const amount = q.total ?? 0;
  const { SalesDocPdf } = await import("@shared/pdf/SalesDocPdf");
  const num = `${t.quote} ${q.quoteNumber}`;
  const blob = await renderPdfBlob(
    <SalesDocPdf brand={{ name: proName, logo: proLogo, primaryColor: DEFAULT_PDF_COLORS.primary, accentColor: DEFAULT_PDF_COLORS.accent }}
      docTitle={num} docNumber={num} metaLines={[`${t.date}: ${q.createdAt.slice(0, 10)}`]}
      clientTitle={t.client} clientName={q.clientName} clientLines={[]}
      itemHeaders={[t.desc, t.qty, t.price, t.disc, t.tax, t.total]} itemWidths={[40, 10, 15, 12, 11, 12]}
      itemRows={[[q.scope || q.serviceType, 1, money(amount), "0%", "0%", money(amount)]]}
      totals={[{ label: t.sub, value: money(amount) }, { label: t.total.toUpperCase(), value: money(amount), grand: true }]}
      sections={[]} />,
  );
  if (!blob) return false;
  window.open(URL.createObjectURL(blob), "_blank", "noopener");
  return true;
}
