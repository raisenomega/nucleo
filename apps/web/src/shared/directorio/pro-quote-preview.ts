// R5b · Preview del PDF con el estilo en edición (NO persiste). Cotización de muestra + marca override.
import { DEFAULT_PDF_COLORS } from "@shared/pdf/pdf-brand";
import { imgToDataUri } from "@shared/lib/img-to-data-uri";
import { openProQuotePdf } from "./pro-quote-pdf";
import type { ProQuote, ProQuoteStyle } from "./pro-billing.types";

const S = { es: { it: "Servicio profesional", cl: "Cliente de muestra" }, en: { it: "Professional service", cl: "Sample client" } } as const;
const base = (lang: "es" | "en"): ProQuote => ({
  id: "preview", quoteNumber: "0001", clientName: S[lang].cl, clientPhone: "", clientEmail: "", clientAddress: "",
  serviceType: S[lang].it, scope: "", items: [{ description: S[lang].it, quantity: 1, unitPrice: 500, taxPct: 0, discountPct: 0, lineTotal: 500 }],
  subtotal: 500, taxTotal: 0, total: 500, notes: "", terms: "", validUntil: null, status: "draft", createdAt: "2026-01-01",
  proName: "", stylePrimary: null, styleAccent: null, styleLogo: null, viewedAt: null,
});

export async function openProStylePreview(style: ProQuoteStyle, proName: string, lang: "es" | "en"): Promise<boolean> {
  const logo = style.logoUrl ? await imgToDataUri(style.logoUrl, 240) : null;
  return openProQuotePdf({ ...base(lang), proName }, lang, {
    name: proName, logo, primaryColor: style.primaryColor || DEFAULT_PDF_COLORS.primary, accentColor: style.accentColor || DEFAULT_PDF_COLORS.accent,
  });
}
