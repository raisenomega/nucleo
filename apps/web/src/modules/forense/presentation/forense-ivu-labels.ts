import { useI18n } from "@shared/i18n";

// FF-11c.2 · Etiquetas i18n de la cédula del IVU (SC 2915). Reusa las claves del encabezado de identidad
// (forenseCedulaHdr*) y añade las propias del IVU. Lo consume forenseIvuMd.
export function useIvuLabels() {
  const { t } = useI18n();
  return {
    section: t("forenseIvuSection"), line: t("forenseCedulaLine"), amount: t("forenseCedulaAmount"), accounts: t("forenseCedulaAccounts"),
    ventasTotales: t("forenseIvuVentasTotales"), estatal: t("forenseIvuEstatal"), municipal: t("forenseIvuMunicipal"), total: t("forenseIvuTotal"),
    estimate: t("forenseIvuEstimate"), due: t("forenseIvuDue"), method: t("forenseIvuMethod"),
    hdrTitle: t("forenseCedulaHdrTitle"), contribuyente: t("forenseCedulaHdrContribuyente"), ein: t("forenseCedulaHdrEin"),
    direccion: t("forenseCedulaHdrDireccion"), regComerciante: t("forenseCedulaHdrRegComerciante"), naturaleza: t("forenseCedulaHdrNaturaleza"),
    entidad: t("forenseCedulaHdrEntidad"), telefono: t("forenseCedulaHdrTelefono"), periodo: t("forenseCedulaHdrPeriodo"),
  };
}
export type IvuLabels = ReturnType<typeof useIvuLabels>;
