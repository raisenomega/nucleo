import type { ReactElement } from "react";
import { signEvidence } from "@finance/infrastructure/supabase-evidence.storage";
import { imgToDataUri } from "@shared/lib/img-to-data-uri";
import type { TranslationKey } from "@shared/i18n";
import type { PdfBrand } from "@shared/pdf/pdf-brand";
import type { CustomerService } from "@shared/portal/service.types";

type T = (k: TranslationKey) => string;
// Firma las evidencias (signed URL) → data-URIs; cap 6/sección, una que falle se omite.
const toUris = async (paths: readonly string[]): Promise<string[]> =>
  (await Promise.all((await signEvidence(paths.slice(0, 6))).filter(Boolean).map((u) => imgToDataUri(u)))).filter((u): u is string => !!u);

// Recibo del servicio en el portal: MISMO comprobante que ya genera el tenant (ServiceCompletionPdf,
// marca del negocio). Alimentado desde CustomerService; sin número formal; no revela al empleado.
export async function serviceReceiptDoc(s: CustomerService, customerName: string, brand: PdfBrand, t: T): Promise<ReactElement> {
  const { ServiceCompletionPdf } = await import("@shared/pdf/ServiceCompletionPdf");
  const photos = { before: await toUris(s.evidenceBefore), after: await toUris(s.evidenceAfter) };
  const data = { date: (s.completedAt ?? s.scheduledTime ?? "").slice(0, 16).replace("T", " "),
    address: s.address, customerName, serviceType: s.serviceType, notes: s.notes || null, completedBy: "" };
  const labels = { title: t("docService"), customer: t("clientName"), service: t("serviceRequested"), date: t("date"),
    address: t("address"), notes: t("notes"), before: t("photosBefore"), after: t("photosAfter"), completedBy: t("performedBy") };
  return <ServiceCompletionPdf data={data} photos={photos} brand={brand} labels={labels} />;
}
