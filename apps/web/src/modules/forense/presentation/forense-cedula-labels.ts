import { useI18n } from "@shared/i18n";

// FF-11b.3c · Etiquetas i18n de la cédula 480.2 (líneas + encabezado de identidad) en un solo objeto, para que
// el panel no cargue decenas de t() inline. Lo consume forenseCedulaMd.
export function useCedulaLabels() {
  const { t } = useI18n();
  return {
    line: t("forenseCedulaLine"), amount: t("forenseCedulaAmount"), cite: t("forenseCedulaCitation"),
    accounts: t("forenseCedulaAccounts"), aup: t("forenseCedulaAup"), inf: t("forenseCedulaInf"), totals: t("forenseCedulaTotals"),
    hdrTitle: t("forenseCedulaHdrTitle"), contribuyente: t("forenseCedulaHdrContribuyente"), ein: t("forenseCedulaHdrEin"),
    direccion: t("forenseCedulaHdrDireccion"), regEstado: t("forenseCedulaHdrRegEstado"), regComerciante: t("forenseCedulaHdrRegComerciante"),
    naturaleza: t("forenseCedulaHdrNaturaleza"), entidad: t("forenseCedulaHdrEntidad"), telefono: t("forenseCedulaHdrTelefono"),
    incorporacion: t("forenseCedulaHdrIncorporacion"), periodo: t("forenseCedulaHdrPeriodo"),
  };
}
export type CedulaLabels = ReturnType<typeof useCedulaLabels>;
